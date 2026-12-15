"""Reads one "Facebook group update" email body and writes that day's quotes into data/quotes.json.

Usage: python3 scripts/quotes.py YYYY-MM-DD email-body.txt

Each quote in the email starts with a line like
  Name — 2026-12-14 8:38am PT — Post: "text...
and its text runs, word for word, to the closing quote before the next entry. Names are not kept.
A body that says no posts were found writes an empty list for the day.
"""
import json, re, sys

HEAD = re.compile(r'^.+? — (\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})([ap]m) PT — (Post|Comment): "', re.M)

def parse(body, date):
    body = body.replace('\r\n', '\n')
    heads = list(HEAD.finditer(body))
    out = []
    for i, m in enumerate(heads):
        end = heads[i + 1].start() if i + 1 < len(heads) else len(body)
        chunk = body[m.end():end].rstrip()
        if not chunk.endswith('"'):
            raise SystemExit('No closing quote for the entry at ' + m.group(0))
        if m.group(1) != date:
            raise SystemExit('Entry dated ' + m.group(1) + ' in the email for ' + date)
        text = chunk[:-1]
        h, mm, ap = int(m.group(2)), m.group(3), m.group(4).upper()
        out.append({'text': text, 'time': f'{m.group(5)}, {h}:{mm} {ap}'})
    if not heads and 'No chairlift-operations posts or comments were found' not in body:
        raise SystemExit('No quotes and no "none found" line. Check the email format.')
    return out

def main():
    date, path = sys.argv[1], sys.argv[2]
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
        raise SystemExit('Date must be YYYY-MM-DD')
    quotes = parse(open(path, encoding='utf-8').read(), date)
    try:
        data = json.load(open('data/quotes.json', encoding='utf-8'))
    except FileNotFoundError:
        data = {}
    data[date] = quotes
    data = dict(sorted(data.items()))
    with open('data/quotes.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')
    print(date, len(quotes), 'quotes')

if __name__ == '__main__':
    main()
