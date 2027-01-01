"""Reads one "Facebook group update" email body and writes its quotes into data/quotes.json.

Usage: python3 scripts/quotes.py YYYY-MM-DD email-body.txt [--tag "Full Name" ...] [--skip "Full Name" ...]

YYYY-MM-DD is the date in the email's subject. Since Dec 16 the email has two sections:
  Previous day — YYYY-MM-DD (after 4:00pm PT)    comments made after the last email
  Current day — YYYY-MM-DD (through 4:00pm PT)    this day up to the email
Previous-day quotes are added to that day's list, after what it already holds. A quote already
there is not added twice. Current-day quotes replace that day's list. An email with no section
lines is the older one-day format and is read as the current day.

Each quote starts with a line like
  Name — 2026-12-14 8:38am PT — Post: "text...
or, when Facebook gave only an age,
  Name — Facebook showed "20h" at 6:53am PT on 2026-12-16 — Comment: "text...
and its text runs, word for word, to the closing quote before the next entry or section.
Names are not kept. Facebook puts the name of the person being answered at the start of a reply;
that name is dropped when it belongs to anyone who wrote an entry in the email or is given with
--tag. A reply that still seems to start with a name is printed as CHECK. An age-only entry keeps its kind (Post, Comment, Reply) but no clock time,
because the age only places it within the hour.
Entries written by a --skip name are left out. The section is for what other people say, so the
daily run skips the accounts behind this site. Always pass them, on reruns too.
A section that says no posts were found writes nothing new for that day.
"""
import argparse, datetime, json, re

NONE = re.compile(r'^No [^\n]*chairlift-operations posts or comments were found', re.M)
SECTION = re.compile(r'^(Previous|Current) day — (\d{4}-\d{2}-\d{2}) \([^)\n]*\)[ \t]*$', re.M)
HEAD = re.compile(
    r'^[^\n]+? — (?:(\d{4}-\d{2}-\d{2}) (\d{1,2}):(\d{2})([ap]m) PT'
    r'|(?:(\d{4}-\d{2}-\d{2}), )?Facebook showed "[^"\n]*" (?:at|during) [^\n"]*?(?: on \d{4}-\d{2}-\d{2})?) — (Post|Comment|Reply): "', re.M)
# Any entry line, matched loosely, to catch a header wording HEAD does not know yet.
ANY_HEAD = re.compile(r'^[^\n"]+ — [^\n]+? — (?:Post|Comment|Reply): "', re.M)

# A reply that may still start with a tagged name: two capitalized words, or a handle with digits.
MAYBE_TAG = re.compile(r"[A-Z][\w'’-]+ (?:[A-Z]\.? )?[A-Z][\w'’-]+ |[A-Za-z_]+\d{2,} ")


def untag(text, names):
    """Text without the tagged name a reply starts with."""
    for n in sorted(names, key=len, reverse=True):
        if text.startswith(n + ' ') and text[len(n) + 1:].strip():
            return text[len(n) + 1:]
    return text


def author(head):
    """The name an entry line starts with."""
    return head.split(' — ')[0].strip()


def parse(body, date, names=(), skip=()):
    """Quotes in one section's text. date is the section's day."""
    heads = list(HEAD.finditer(body))
    loose = len(ANY_HEAD.findall(body))
    if loose != len(heads):
        raise SystemExit(f'{loose} entry lines for {date} but {len(heads)} parsed. Check the email format.')
    out = []
    for i, m in enumerate(heads):
        end = heads[i + 1].start() if i + 1 < len(heads) else len(body)
        chunk = body[m.end():end].rstrip()
        if not chunk.endswith('"'):
            raise SystemExit('No closing quote for the entry at ' + m.group(0))
        dated = m.group(1) or m.group(5)
        if dated and dated != date:
            raise SystemExit('Entry dated ' + dated + ' in the section for ' + date)
        if author(m.group(0)).casefold() in {n.strip().casefold() for n in skip}:
            print(date, 'skipped one', m.group(6).lower(), 'from a --skip name')
            continue
        if m.group(1):
            h, mm, ap = int(m.group(2)), m.group(3), m.group(4).upper()
            label = f'{m.group(6)}, {h}:{mm} {ap}'
        else:
            label = m.group(6)
        text = chunk[:-1]
        if m.group(6) == 'Reply':
            text = untag(text, names)
            if MAYBE_TAG.match(text):
                print('CHECK, may start with a tagged name:', text[:60])
        out.append({'text': text, 'time': label})
    if not heads and not NONE.search(body):
        raise SystemExit('No quotes and no "none found" line for ' + date + '. Check the email format.')
    return out


def sections(body, date, tags=(), skip=()):
    """[(kind, day, quotes)] for the email dated date."""
    names = {author(m.group(0)) for m in HEAD.finditer(body)} | set(tags) | set(skip)
    marks = list(SECTION.finditer(body))
    if not marks:
        return [('Current', date, parse(body, date, names, skip))]
    if body[:marks[0].start()].strip():
        raise SystemExit('Text before the first section line. Check the email format.')
    prev = (datetime.date.fromisoformat(date) - datetime.timedelta(days=1)).isoformat()
    want = {'Previous': prev, 'Current': date}
    out, seen = [], set()
    for i, m in enumerate(marks):
        kind, day = m.group(1), m.group(2)
        if kind in seen:
            raise SystemExit('Two ' + kind + ' day sections.')
        seen.add(kind)
        if day != want[kind]:
            raise SystemExit(kind + ' day section is dated ' + day + ', expected ' + want[kind])
        end = marks[i + 1].start() if i + 1 < len(marks) else len(body)
        out.append((kind, day, parse(body[m.end():end], day, names, skip)))
    if 'Current' not in seen:
        raise SystemExit('No current day section.')
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('date')
    ap.add_argument('path')
    ap.add_argument('--tag', action='append', default=[], help='a tagged name to drop from the start of replies')
    ap.add_argument('--skip', action='append', default=[], help='an author whose entries are left out')
    args = ap.parse_args()
    date, path = args.date, args.path
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', date):
        raise SystemExit('Date must be YYYY-MM-DD')
    body = open(path, encoding='utf-8').read().replace('\r\n', '\n')
    parts = sections(body, date, args.tag, args.skip)
    try:
        data = json.load(open('data/quotes.json', encoding='utf-8'))
    except FileNotFoundError:
        data = {}
    for kind, day, quotes in parts:
        if kind == 'Current':
            data[day] = quotes
            print(day, 'current day:', len(quotes), 'quotes')
        else:
            have = data.get(day) or []
            new = [q for q in quotes if q not in have]
            data[day] = have + new
            print(day, 'previous day:', len(quotes), 'in email,', len(new), 'added,', len(data[day]), 'total')
    data = dict(sorted(data.items()))
    with open('data/quotes.json', 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=1)
        f.write('\n')


if __name__ == '__main__':
    main()
