"""Pronunciation choices and passage eligibility for the local TTS pipeline."""
import json,re
from pathlib import Path

catalog=json.loads(Path('content/tts-pronunciation.json').read_text(encoding='utf-8'))
assert catalog['version']==1
seen=set()
for r in catalog['phrases']:
    assert re.fullmatch(r'[\u3400-\u9fff]+',r['text']) and r['text'] not in seen
    assert len(r['text'])==len(r['pinyin']) and all(re.fullmatch(r'[a-züāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+',p) for p in r['pinyin'])
    assert r['tag'] in ['v','r'];seen.add(r['text'])

def choices(text,language):
    return [r for r in catalog['phrases'] if r['text'] in text] if language=='zh' else []

def configure():
    import jieba
    from pypinyin import load_phrases_dict
    for r in catalog['phrases']:
        load_phrases_dict({r['text']:[[p] for p in r['pinyin']]})
        jieba.add_word(r['text'],freq=2000000,tag=r['tag'])

def settings(text,language):
    matched=choices(text,language)
    return {'pronunciationOverrides':{'version':catalog['version'],'phrases':matched}} if matched else {}

def passages_for_audio(pack):
    # Gapped exam text is a reading task, not a transcript to speak with blank numbers.
    return [p for p in pack['passages'] if p.get('audioStatus')!='not-applicable-gapped-exam-reading']

if __name__=='__main__':
    ordinary={'id':'listen','text':'Hello','audioStatus':'browser-fallback-unverified'}
    gapped={'id':'exam','text':'Please [1] here','audioStatus':'not-applicable-gapped-exam-reading'}
    assert passages_for_audio({'passages':[ordinary,gapped]})==[ordinary]
    assert passages_for_audio({'passages':[gapped]})==[]
    assert passages_for_audio({'passages':[{'text':'Original passage'}]})==[{'text':'Original passage'}]
    from misaki.zh import ZHG2P
    g=ZHG2P(version='1.1');configure()
    for text,expected in [('多长时间','ㄔㄤ2'),('你每天学中文多长时间？','ㄔㄤ2'),('我去过北京。','ㄑㄩ4ㄍ我5'),('她没吃过饺子。','ㄔ十1ㄍ我5'),('门开着。','ㄓㄜ5'),('过马路','ㄍ我4'),('经过','ㄐ应1ㄍ我4')]:
        actual=g(text)[0];assert expected in actual,(text,actual,expected)
    assert not choices('过去','zh') and not choices('a long time','en')
    print('7 G2P pronunciation checks passed; acoustic quality remains unreviewed')
