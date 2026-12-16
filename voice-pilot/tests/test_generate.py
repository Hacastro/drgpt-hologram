import importlib.util,json,pathlib,tempfile,unittest
root=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('generator',root/'generate.py');g=importlib.util.module_from_spec(spec);spec.loader.exec_module(g)
class TestPlan(unittest.TestCase):
 def test_real_manifest(self):
  with tempfile.TemporaryDirectory() as d:
   rows=g.make_plan(json.loads((root/'narrations.json').read_text()),'voice','eleven_multilingual_v2',pathlib.Path(d));self.assertEqual(len(rows),16);self.assertEqual(len({r['filename'] for r in rows}),16);self.assertEqual(sum(r['characters'] for r in rows),4828);self.assertTrue(all(not r['cached'] for r in rows))
 def test_cache_and_changes(self):
  with tempfile.TemporaryDirectory() as d:
   dest=pathlib.Path(d);items=[{'id':'harvey','en':'hello','es':'hola'}];r=g.make_plan(items,'voice','a',dest);(dest/r[0]['filename']).write_bytes(b'x'*301);self.assertTrue(g.make_plan(items,'voice','a',dest)[0]['cached']);self.assertFalse(g.make_plan(items,'voice','b',dest)[0]['cached']);self.assertFalse(g.make_plan(items,'other','a',dest)[0]['cached'])
 def test_invalid_ids(self):
  with tempfile.TemporaryDirectory() as d:
   for s in ('../outside','x/y',''):
    with self.assertRaises(ValueError):g.make_plan([{'id':s,'en':'x','es':'y'}],'v','m',pathlib.Path(d))
if __name__=='__main__':unittest.main()
