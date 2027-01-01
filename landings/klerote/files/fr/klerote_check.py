import hashlib, json, struct, sys
from urllib.request import urlopen

def sha(x):
    return hashlib.sha256(x).digest()
def read(name):
    try:
        return open(name, "rb").read()
    except OSError:
        sys.exit(f"Il manque {name}.")

data = read("klerote-list.txt")
draw = read("klerote-draw.txt").decode()
names = data.decode().splitlines()
seal = sha(data).hex()
print(seal)

rows = [r.split(": ", 1)
        for r in draw.splitlines()
        if ": " in r]
turn = dict(rows)
if seal != turn.get("list"):
    sys.exit("Cette liste ne "
             "correspond pas à "
             "klerote-draw.txt.")
seats = sum(r[0] in ("drawn", "reserve")
            for r in rows)

drand = (
    "https://api.drand.sh/"
    "52db9ba70e0cc0f6eaf7803dd07447a1"
    "f5477735fd3f661792ba94600c84e971")
link = f"{drand}/public/{turn['round']}"
try:
    page = urlopen(link, timeout=20)
except OSError:
    sys.exit("drand n’a pas répondu.")
number = json.load(page)["randomness"]

mix = f"klerote/1\n{seal}\n{number}"
key = sha(mix.encode()) + b"draw\0\0\0"
run = b"".join(sha(key + bytes([i]))
               for i in range(16))
r = iter(struct.unpack(">128I", run))
for i in range(seats):
    left = len(names) - i
    fair = 2**32 - 2**32 % left
    while (d := next(r)) >= fair: pass
    j = i + d % left
    won, names[j] = names[j], names[i]
    print(won)
