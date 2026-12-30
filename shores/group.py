from pathlib import Path
f=Path('shores/grow.mjs')
f.write_text(f.read_text().replace('const todo=seeds.slice();','const offset=Number(process.env.BATCH);assert([0,6,12].includes(offset));const todo=seeds.slice(offset,offset+6);'))
Path('batch.cjs').write_text("process.env.BATCH=process.argv.pop();\nimport('./shores/grow.mjs');\n")
