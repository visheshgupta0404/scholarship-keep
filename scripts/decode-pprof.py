"""Decode sampled CPU totals using the public google/pprof profile.proto schema.
Only relevant fields are declared; protobuf preserves/skips all other fields.
Requires the existing Python google.protobuf installation, not an app dependency.
"""
import collections, gzip, json, sys
from pathlib import Path
from google.protobuf import descriptor_pb2, descriptor_pool, message_factory
fd=descriptor_pb2.FileDescriptorProto(name='profile_subset.proto',package='perftools.profiles',syntax='proto3')
T=descriptor_pb2.FieldDescriptorProto
spec={
 'ValueType':[('type',1,T.TYPE_INT64,None,False),('unit',2,T.TYPE_INT64,None,False)],
 'Sample':[('location_id',1,T.TYPE_UINT64,None,True),('value',2,T.TYPE_INT64,None,True)],
 'Line':[('function_id',1,T.TYPE_UINT64,None,False),('line',2,T.TYPE_INT64,None,False),('column',3,T.TYPE_INT64,None,False)],
 'Location':[('id',1,T.TYPE_UINT64,None,False),('line',4,T.TYPE_MESSAGE,'Line',True)],
 'Function':[('id',1,T.TYPE_UINT64,None,False),('name',2,T.TYPE_INT64,None,False),('filename',4,T.TYPE_INT64,None,False)],
 'Profile':[('sample_type',1,T.TYPE_MESSAGE,'ValueType',True),('sample',2,T.TYPE_MESSAGE,'Sample',True),('location',4,T.TYPE_MESSAGE,'Location',True),('function',5,T.TYPE_MESSAGE,'Function',True),('string_table',6,T.TYPE_STRING,None,True),('duration_nanos',10,T.TYPE_INT64,None,False),('period',12,T.TYPE_INT64,None,False)]}
for name,fields in spec.items():
 m=fd.message_type.add(name=name)
 for name,num,typ,msg,repeated in fields:
  f=m.field.add(name=name,number=num,type=typ,label=T.LABEL_REPEATED if repeated else T.LABEL_OPTIONAL)
  if msg:f.type_name='.perftools.profiles.'+msg
pool=descriptor_pool.DescriptorPool();pool.Add(fd)
Profile=message_factory.GetMessageClass(pool.FindMessageTypeByName('perftools.profiles.Profile'))
def decode(data):
 p=Profile();p.ParseFromString(gzip.decompress(data) if data[:2]==b'\x1f\x8b' else data)
 strings=list(p.string_table)
 def st(i):return strings[i] if 0<=i<len(strings) else '<invalid-string-index>'
 funcs={f.id:{'name':st(f.name),'file':st(f.filename)} for f in p.function}
 locations={l.id:[{**funcs.get(x.function_id,{'name':'<unknown>','file':''}),'line':x.line} for x in l.line] for l in p.location}
 types=[{'type':st(t.type),'unit':st(t.unit)} for t in p.sample_type]
 index=next((i for i,t in enumerate(types) if t['type']=='cpu'),len(types)-1)
 totals=collections.Counter();flat=collections.Counter();cumulative=collections.Counter()
 for sample in p.sample:
  if len(sample.value)!=len(types):raise ValueError('Sample value count differs from sample_type count')
  val=sample.value[index];frames=[(x['name'],x['file'],x['line']) for loc in sample.location_id for x in locations.get(loc,[])]
  leaf=frames[0] if frames else ('<unknown>','',0)
  flat[leaf]+=val
  for frame in set(frames):cumulative[frame]+=val
  totals['all']+=val
  totals['idle' if any(n=='(idle)' for n,_,_ in frames) else 'nonIdle']+=val
 return {'sampleTypes':types,'valueUnit':types[index]['unit'] if types else None,'durationNs':p.duration_nanos,'samplePeriod':p.period,'sampleRecords':len(p.sample),'totals':dict(totals),'flatTop':[{'function':k[0],'file':k[1],'line':k[2],'value':v} for k,v in flat.most_common(20)],'inclusiveTop':[{'function':k[0],'file':k[1],'line':k[2],'value':v} for k,v in cumulative.most_common(20)]}
# Schema sanity check: independent constructed fixture contains an idle and active sample.
p=Profile();p.string_table.extend(['','cpu','nanoseconds','(idle)','validate','test.ts']);p.sample_type.add(type=1,unit=2);p.function.add(id=1,name=3);p.function.add(id=2,name=4,filename=5);p.location.add(id=1).line.add(function_id=1);p.location.add(id=2).line.add(function_id=2,line=12);p.sample.add(location_id=[1],value=[100]);p.sample.add(location_id=[2],value=[50]);assert decode(p.SerializeToString())['totals']=={'all':150,'idle':100,'nonIdle':50}
if __name__=='__main__':
 report=decode(Path(sys.argv[1]).read_bytes());Path(sys.argv[2]).write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report,indent=2))
