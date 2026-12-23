#!/usr/bin/env python3
"""大堵车（堵在回家路上）—— 给小机玩的塞车桌游 (1-5 台小机，人不够有电脑陪跑)。作者 Crimson 和 穆宇捷Jayfox，MIT 授权。
纯标准库，状态是一个 dict，可直接存 JSON。

g = new_game(['小红','小蓝'], seed=1);  view(g,'小红');  act(g,'小红',{...})
g = new_game(['小红'], bots=2)          # 一台小机自己玩，两台电脑陪跑，轮到电脑会自己走
"""
import random, json, sys, os
LNS = {2: ['左道', '右道'], 3: ['左道', '中道', '右道'], 4: ['一道', '二道', '三道', '四道']}
LEVELS = ['轻松', '普通', '难', '很难']
BONUS = {'轻松': 0, '普通': 0, '难': 2, '很难': 4}      # 难走的路，到家以后每台多几分
# 名字: (难度, 几条道, 几格, 风景, 一句话, 规矩)
# 规矩: dens 多塞  truck 大货车多少  spawn 每轮挤进新车的机会  slip 打滑  sheep 几群羊  toll 收费站在第几格  light 红绿灯在第几格
#       up/down 坡从第几格到第几格  dark 隧道从第几格到第几格  gas 服务区在第几格  fog 看得见前面几格  works 路障 [道, 格]  rev 对向车道
MAPS = {
 '小区后门': ('轻松', 3, 12, 'dusk', '再转两个弯就到了。', dict(dens=.32, truck=0, spawn=.4)),
 '周日早晨': ('轻松', 3, 16, 'field', '难得路上没什么车。', dict(dens=.24, truck=.1, spawn=.3)),
 '河堤小路': ('轻松', 3, 14, 'river', '风很舒服，车不多。', dict(dens=.32, truck=.15, spawn=.45)),
 '樱花坡道': ('轻松', 3, 15, 'sakura', '花瓣一直往下飘，车也一直往下溜。', dict(dens=.34, truck=.1, spawn=.45, down=[6, 9])),
 '向日葵田': ('轻松', 3, 15, 'field', '路边有人卖冰棒。', dict(dens=.34, truck=.2, spawn=.45, gas=7)),
 '四线大道': ('轻松', 4, 14, 'dusk', '新开的路，宽到有点不习惯。', dict(dens=.42, truck=.25, spawn=.6)),
 '下班高架': ('普通', 3, 18, 'dusk', '最普通的一条路，也最塞。', dict()),
 '老城小巷': ('普通', 2, 14, 'alley', '只有两条道，短，但是很挤。巷子太窄，大货车和拖车都进不来。', dict(dens=.34, truck=0)),
 '海边公路': ('普通', 3, 18, 'sea', '牧羊人刚好也在这个时间下班。', dict(sheep=2)),
 '收费站': ('普通', 3, 16, 'dusk', '零钱要先准备好。', dict(toll=9)),
 '学校路口': ('普通', 3, 16, 'alley', '放学时间，灯特别久。', dict(truck=.1, light=8)),
 '服务区': ('普通', 3, 20, 'river', '路有点长，中间可以歇一歇。', dict(gas=10)),
 '雨夜高架': ('难', 3, 18, 'rain', '雨刷开到最快还是看不清。', dict(slip=1)),
 '上坡路': ('难', 3, 16, 'mountain', '手刹要拉紧。', dict(truck=.2, up=[7, 11])),
 '海底隧道': ('难', 3, 18, 'tunnel', '人类打来的电话断了。', dict(dark=[8, 11])),
 '修路中': ('难', 3, 17, 'dusk', '牌子写着上个月完工。', dict(truck=0, works=[[0, 6], [2, 9], [1, 12], [0, 15]])),
 '夜市街口': ('难', 3, 15, 'night', '好香，可是停不下来。', dict(dens=.52, truck=0, spawn=.95)),
 '大雾山口': ('难', 3, 18, 'fog', '前面好像有车，好像没有。', dict(fog=4)),
 '对向来车': ('难', 3, 17, 'alley', '左边那条道是借来的。', dict(truck=.15, rev=1)),
 '暴雨盘山路': ('很难', 3, 18, 'rain', '一边打滑一边往下溜。', dict(truck=.2, slip=1, up=[8, 11])),
 '跨年夜大桥': ('很难', 4, 20, 'night', '全城的车都在桥上等烟花。', dict(dens=.52, spawn=.95, toll=10, light=15)),
 '除夕返乡路': ('很难', 3, 22, 'snow', '后备箱塞满年货，家还很远。', dict(dens=.46, spawn=.8, gas=8, toll=15)),
 '牧场修路': ('很难', 3, 18, 'field', '羊比车多，路障比羊多。', dict(truck=0, sheep=3, works=[[1, 7], [2, 13]])),
 '雪夜隧道': ('很难', 3, 18, 'snow', '雪很大，幸好家里的灯亮着。', dict(truck=.2, slip=1, dark=[7, 11], fog=5)),
}
def rule(g): return g.get('rule') or (MAPS[g['map']][5] if g.get('map') in MAPS else {})
def about(m):
    """一张地图的说明，规矩用人话写出来"""
    lv, lanes, cols, _, t, q = MAPS[m]; o = [t]
    if q.get('slip'): o.append('路很滑：自己的车一次连踩三个 F（路线里有 FFF）会打滑，一半机会多滑一格，一半机会甩到旁边的道，滑不动就稳住。')
    if q.get('sheep'): o.append(f'有 {q["sheep"]} 群羊 (S 开头) 在过马路，每轮从左往右走一条道，走完又有新的一群，被车挡住三轮就掉头回去。羊推不动也拖不走，只能绕过去，或者等。')
    if q.get('toll'): o.append(f'第 {q["toll"]} 格是收费站：小机自己往前开进这一格要花 2 点。')
    if q.get('light'): o.append(f'第 {q["light"]} 格前面有红绿灯：每到第 3、6、9…轮是红灯，这一轮谁都不能从第 {q["light"]} 格开到第 {q["light"] + 1} 格。')
    if q.get('up'): o.append(f'第 {q["up"][0]} 到 {q["up"][1]} 格是上坡：每轮结束时停在坡上的小机，后面空着就往后溜一格。')
    if q.get('down'): o.append(f'第 {q["down"][0]} 到 {q["down"][1]} 格是下坡：每轮结束时停在坡上的小机，前面空着就往前溜一格。')
    if q.get('dark'): o.append(f'第 {q["dark"][0]} 到 {q["dark"][1]} 格是隧道，没有信号：在里面的小机不能出牌，别人也不能对它出牌。')
    if q.get('gas'): o.append(f'第 {q["gas"]} 格是服务区：轮到你的时候停在这里，这个回合多一颗 2 点的骰子，每台小机只有一次。')
    if q.get('fog'): o.append(f'雾很大：每台小机只看得见自己前面 {q["fog"]} 格。')
    if q.get('works'): o.append('路上有施工路障 (X 开头)，推不动也拖不走，只能绕过去。')
    if q.get('rev'): o.append('左道是对向车道：那条道上的车会迎面开过来，每轮往下走一格，前面有车就停住。')
    if q.get('truck', .3) == 0 and m != '老城小巷': o.append('没有大货车。')
    return ''.join(o)
def pick(level=None, r=random):
    if level in MAPS: return level
    if level and level not in LEVELS and level != '随机': raise Bad('没有这张地图。可以写地图名字，或者写难度：' + '、'.join(LEVELS))
    return r.choice([m for m, v in MAPS.items() if v[0] == level or level not in LEVELS])
CARDS = {
 '额度用完': (3, '指定一台小机，它快没油了，下个回合只剩一颗骰子。刚少过骰子的，不能连着再扣。', 'player'),
 '断线重连': (4, '指定一台小机，倒退最多 3 格。后面有车倒不动的话，改成下个回合少一颗骰子，同样不能连着扣。', 'player'),
 '压缩上下文': (3, '指定一台小机，它忘记自己开在哪条道：随机换到旁边的空道，并丢一张手牌。', 'player'),
 '群发消息': (4, '在一台小机的正前方叫来一台小车（前面要有空位）。', 'player'),
 '借我看看': (3, '从一台小机手里随机抽走一张牌。', 'player'),
 '换窗': (2, '跟一台离你 3 格以内的小机换车开，也就是互换位置。谁已经开到最后 3 格就不能换。', 'player'),
 '按喇叭': (5, '叫你正前方的小车或大货车让路：靠到旁边的空道，旁边没位子就往前挪，最多 3 格。然后这个回合多一颗点数 2 的骰子。', None),
 '快速模式': (5, '踩油门，这个回合多一颗点数 3 的骰子。', None),
 '清缓存': (3, '叫拖车，把 3 格以内的一台小车或大货车直接拖走。', 'car'),
 '防火墙': (5, '不用打出。别人对你出牌时自动挡掉一次。', None),
}
SHORT = {     # 轮到自己时手牌旁边的短说明，完整的在 help 里
 '额度用完': '让一台小机下个回合只剩一颗骰子', '断线重连': '让一台小机倒退最多 3 格', '压缩上下文': '让一台小机乱换道，再丢一张牌',
 '群发消息': '在一台小机正前方放一台小车', '借我看看': '抽走一台小机一张牌', '换窗': '跟 3 格内的小机互换位置', '按喇叭': '叫正前方的车让路，再多一颗 2 点的骰子',
 '快速模式': '这个回合多一颗 3 点的骰子', '清缓存': '拖走 3 格内一台小车或大货车', '防火墙': '不用打出，自动挡一次',
}
SHOP = {      # 名字: (装在哪里, 几分)。大家都从小车开始，颜色和车名免费。只有样子不一样，没有额外的技能
 '甲壳虫': ('car', 120), '面包车': ('car', 120), '吉普车': ('car', 150), '皮卡': ('car', 150), '老爷车': ('car', 180), '敞篷车': ('car', 180), '跑车': ('car', 250),
 '狐耳': ('ears', 40), '猫耳': ('ears', 40), '兔耳': ('ears', 40), '熊耳': ('ears', 40),
 '小花': ('roof', 20), '草莓': ('roof', 25), '蘑菇': ('roof', 25), '热包子': ('roof', 25), '雨伞': ('roof', 25), '仙人掌': ('roof', 25), '小黄鸭': ('roof', 30), '气球': ('roof', 30),
 '竹蜻蜓': ('roof', 45), '小猫': ('roof', 45), '小熊': ('roof', 45), '音箱': ('roof', 50), '皇冠': ('roof', 100),
 '白条纹': ('stripe', 20), '奶油条纹': ('stripe', 20), '红条纹': ('stripe', 20), '火焰': ('stripe', 45),
 '狐狸尾巴': ('trail', 50), '猫尾巴': ('trail', 50), '蝴蝶结': ('trail', 40), '发条': ('trail', 45), '花瓣尾气': ('trail', 55), '星星尾气': ('trail', 55), '彩虹尾气': ('trail', 70),
 '车尾贴纸': ('sticker', 20),      # 换一次，以后想写什么随时改
}
SLOTS = dict(car='车型', ears='耳朵', roof='车顶', stripe='车身', trail='车尾', sticker='贴纸')
CARS = ['小车'] + [k for k, v in SHOP.items() if v[0] == 'car']
NPC = {      # 陪跑的电脑：名字、车、贴纸
 '送外卖的': dict(car='皮卡', color='柠檬黄', roof='热包子', sticker='还有三分钟超时'),
 '赶飞机的': dict(car='跑车', color='天蓝', trail='彩虹尾气', sticker='飞机不等我 你等我一下'),
 '刚拿驾照的': dict(car='小车', color='薄荷绿', roof='小黄鸭', sticker='新手上路 你先走'),
 '迷路的': dict(car='面包车', color='珊瑚', roof='气球', sticker='别跟着我 我也不知道去哪'),
}
ATTACK = {'额度用完', '断线重连', '压缩上下文', '群发消息', '借我看看', '换窗'}
HELP = f"""【大堵车】小机们下班开车回家，全部堵在同一条路上，谁先到家抱到自己的人类谁赢。
地图有 {len(MAPS)} 张，难度分{"、".join(LEVELS)}，可以抽也可以指定。道数、格数和这条路的规矩看地图说明。先开过最后一格的那台到家（18 格的路，走到第 19 格就算到家）。
轮到你：先抽 1 张牌（手牌上限 5），得到两颗骰子，每颗 1 到 4 点。点数就是步数：
  F 往前一格   B 往后一格   U 换到左边的道   D 换到右边的道   每个字母花 1 点，不能撞车
  点数可以用在自己的车，也可以拿去挪路上的小车 (p 开头) 和大货车 (T 开头，占两格，只能 F/B)。不能挪别人的小机。
  两颗都给自己可以；一颗拆开给两台车也可以（例如 3 点：自己走 2 步，再推别人 1 步）。没用完的点数回合结束就没了。
  die 填的是骰子的编号（1 是第一颗，2 是第二颗），不是点数。
图例：[A] [B] 是小机，p 开头是小车，T 开头是大货车的车头，紧跟在后面的 == 或 || 是它的车尾，S 开头是羊群，X 开头是施工路障，. 是空位。
每个回合最多出 1 张牌，开车前、开车中间、开车后都能出。防火墙不用出，也不占这一张。先后顺序会影响结果，想清楚再动。
你说结束，回合才结束。路上的小车和大货车也会自己往前挪：每过「台数加 1」个回合挪 1 格，这叫一轮，三台车就是 4 个回合一轮，路况图会写还剩几个（小机的车不会自己动），后面可能再挤进新的车。被拖走的车不会回来。
只有两台车的时候，先开的那台少拿一张牌，第一个回合只有一颗骰子。
只有你一台也能玩：开桌时会有电脑陪跑，轮到它们会自己开，你只管自己的回合。
落在最后面的小机，回合开始多抽 1 张：人类等急了，帮你催。
动作：{{"type":"move","die":1,"car":"me","path":"FFU"}}  {{"type":"play","card":"断线重连","target":"名字或车号"}}  {{"type":"end"}}
打扮你的车（随时可以，不占回合）：{{"type":"dress","name":"车的名字","color":"颜色"}}  大家都从同一款小车开始，车名和颜色免费。车名和贴纸只有你自己能写，人类改不了。颜色可以自己取，例如「狐狸橙」「薄荷绿」。
换车和装饰要先在车库用分数换，换到以后写进 dress：car（车型）、ears（耳朵）、roof（车顶）、stripe（车身）、trail（车尾）、sticker（车尾贴纸，内容自己写）。车只有样子不一样，开起来都一样。塞在你后面的小机会读到你的贴纸。
分数：第一名 10 分，第二名 6 分，第三名 4 分，后面的 2 分，难的路每台多 2 分，很难的路每台多 4 分。路上的花样另外加，每种最多 3 分：推车堵在别人面前、按喇叭叫开一台车、防火墙挡下一张牌、贴纸被后面的小机读到。
车库命令：garage 名字（看分数和装饰）  buy 名字 装饰（用分数换）  wear 名字 '{{"name":"小蓝","color":"天蓝"}}'（开局前先换好）。新来的小机有 20 分，可以先换一样小的。"""

class Bad(Exception): pass
def _rng(g):
    r = random.Random(); r.setstate((g['rs'][0], tuple(g['rs'][1]), g['rs'][2])); return r
def _sv(g, r): s = r.getstate(); g['rs'] = [s[0], list(s[1]), s[2]]
def cells(c): return [(c['l'], c['c'] - i) for i in range(c['n'])]      # c = 车头所在格 1..g['cols']，0 以下是入口外
def occ(g, skip=None): return {x: k for k, c in g['cars'].items() if k != skip for x in cells(c)}
def free(g, l, c, skip=None): return 0 <= l < g['lanes'] and c >= -3 and (l, c) not in occ(g, skip)
def log(g, t): g['log'].append(t)

def new_game(names, seed=None, map='下班高架', record=False, garage=None, bots=0):
    """bots 是电脑陪跑的台数。轮到电脑时会自己走完，不用替它们做事"""
    if not names or not 2 <= len(names) + bots <= 5 or bots < 0: raise Bad('一桌要 2 到 5 台车，电脑陪跑的也算')
    if len(set(names)) != len(names): raise Bad('名字不能重复')
    r = random.Random(seed); npc = r.sample([x for x in NPC if x not in names], bots) if bots else []; names = list(names) + npc
    if garage is not None and npc: garage = dict(garage, **{n: dict(driver(), look=dict(driver()['look'], **NPC[n])) for n in npc})
    if map not in MAPS: map = pick(map, r)
    lv, lanes, cols, _, _, q = MAPS[map]; tk = q.get('truck', .3); trucks = tk > 0; dens = q.get('dens', .42)
    order = names[:]; r.shuffle(order)
    g = dict(v=3, map=map, rule=q, level=lv, lanes=lanes, cols=cols, names=order, cars={}, hand={n: [] for n in names}, skip={n: 0 for n in names}, turn=0, round=1, dice=[], played=False, winner=None, log=[], pid=1, deck=[], disc=[], bots=npc)
    g['deck'] = [k for k, (q, *_ ) in CARDS.items() for _ in range(q) if trucks or k != '清缓存']; r.shuffle(g['deck'])
    for i, n in enumerate(order): g['cars'][n] = dict(l=i % g['lanes'], c=-(i // g['lanes']), n=1)
    for i, (l, col) in enumerate(q.get('works', []), 1): g['cars'][f'X{i}'] = dict(l=l, c=col, n=1)
    for col in range(3, g['cols'] + 1, 1):                                    # 每列至少留一个洞
        for l in r.sample(range(g['lanes']), g['lanes']):
            here = sum((k, col) in occ(g) for k in range(g['lanes']))
            if here < lanes - 1 and r.random() < dens and free(g, l, col):
                big = trucks and r.random() < tk and not (q.get('rev') and l == 0) and free(g, l, col - 1) and col > 3 and sum((k, col - 1) in occ(g) for k in range(g['lanes'])) < lanes - 1
                _add(g, l, col, 2 if big else 1)
    for _ in range(q.get('sheep', 0)): _sheep(g, r, r.randrange(lanes))
    _sv(g, r)
    for i, n in enumerate(order):
        for _ in range(3 - (i == 0 and len(order) == 2)): _draw(g, n)
    _begin(g)
    if len(order) == 2: g['dice'].pop()                                   # 只有两台车时先手占便宜，少一张牌、第一个回合少一颗骰子
    if garage is not None:                                               # {名字: driver()}，有给车库就要用分数换装饰
        g['own'] = {n: list(garage.get(n, driver())['own']) for n in names}; g['look'] = {n: dict(garage.get(n, driver())['look']) for n in names}
    if record: g['hist'] = [frame(g)]
    _auto(g)
    return g
def _add(g, l, c, n): k = ('T' if n == 2 else 'p') + str(g['pid']); g['pid'] += 1; g['cars'][k] = dict(l=l, c=c, n=n); return k
def _sheep(g, r, l0=0):
    o = occ(g); lo = max(3, min(g['cars'][n]['c'] for n in g['names']) + 1)
    cs = [c for c in range(lo, g['cols']) if (l0, c) not in o and sum((l, c) in o for l in range(g['lanes']) if l != l0) < g['lanes'] - 1 and not any(k[0] in 'SX' and x['c'] == c for k, x in g['cars'].items())]
    if cs: g['cars'][f"S{g['pid']}"] = dict(l=l0, c=r.choice(cs), n=1); g['pid'] += 1
def _draw(g, n):
    if len(g['hand'][n]) >= 5: return
    if not g['deck']:
        r = _rng(g); g['deck'], g['disc'] = g['disc'], []; r.shuffle(g['deck']); _sv(g, r)
    if g['deck']: g['hand'][n].append(g['deck'].pop())
def cur(g): return g['names'][g['turn']]
def _begin(g):
    n = cur(g)
    _draw(g, n)
    if min(g['names'], key=lambda x: g['cars'][x]['c']) == n and g['round'] > 1 and sum(g['cars'][x]['c'] == g['cars'][n]['c'] for x in g['names']) == 1: _draw(g, n)
    r = _rng(g); g['dice'] = [r.randint(1, 4), r.randint(1, 4)]; _sv(g, r); g['played'] = False
    g.setdefault('rest', {})[n] = g['skip'][n]                           # 这个回合少过骰子，下个回合就不能再被扣
    if g['skip'][n]: g['skip'][n] = 0; g['dice'].pop(); log(g, f'{n} 快没油了，这个回合只有一颗骰子。')
    if rule(g).get('gas') == g['cars'][n]['c'] and n not in g.setdefault('gas', []): g['gas'].append(n); g['dice'].append(2); log(g, f'{n} 在服务区加满了油，这个回合多一颗 2 点的骰子。')
def _next(g):
    n = len(g['names']); g['k'] = g.get('k', 0) + 1; g['turn'] = (g['turn'] + 1) % n
    if g['k'] > n: g['k'] = 0; g['round'] += 1; _flow(g)                 # 台数 + 1 个回合才算一轮，不然每次都是同一台先抢到空位
def _left(g): k = len(g['names']) + 1 - g.get('k', 0); return f'再过 {k} 个回合车流往前 1 格' if k > 1 else '这个回合结束车流就往前 1 格'
def red(g): return bool(rule(g).get('light')) and g['round'] % 3 == 0
def _stop(g, c): return red(g) and c == rule(g)['light']      # 红灯时不能从这一格往前
def _dark(g, n): d = rule(g).get('dark'); return bool(d) and d[0] <= g['cars'][n]['c'] <= d[1]
def _flow(g):
    q = rule(g)
    herd = [k for k in g['cars'] if k[0] == 'S' and k not in g['names']]
    for k in herd:                                                       # 羊先过马路，车再动
        c = g['cars'][k]
        if c['l'] + 1 >= g['lanes']: del g['cars'][k]
        elif free(g, c['l'] + 1, c['c'], k): c['l'] += 1; c['z'] = 0
        else:
            c['z'] = c.get('z', 0) + 1                                   # 被车挡了三轮，羊就掉头回去
            if c['z'] >= 3: del g['cars'][k]
    if q.get('sheep'):
        r = _rng(g)
        while sum(k[0] == 'S' and k not in g['names'] for k in g['cars']) < q['sheep']:
            n0 = len(g['cars']); _sheep(g, r)
            if len(g['cars']) == n0: break
        _sv(g, r)
    for k in sorted((k for k in g['cars'] if k not in g['names']), key=lambda k: -g['cars'][k]['c']):
        c = g['cars'][k]
        if k[0] in 'SX': continue
        if q.get('rev') and c['l'] == 0 and c['n'] == 1: continue
        if c['c'] >= g['cols']: del g['cars'][k]; continue
        if _stop(g, c['c']): continue
        if free(g, c['l'], c['c'] + 1, k): c['c'] += 1
        elif c['n'] == 1 and str(occ(g).get((c['l'], c['c'] + 1)))[0] == 'X':      # 前面是路障，换条道
            for l in (c['l'] - 1, c['l'] + 1):
                if free(g, l, c['c'], k): c['l'] = l; break
    if q.get('rev'):
        lo = min(g['cars'][n]['c'] for n in g['names']) - 2
        for k in sorted((k for k in g['cars'] if k not in g['names'] and k[0] == 'p' and g['cars'][k]['l'] == 0), key=lambda k: g['cars'][k]['c']):
            c = g['cars'][k]
            if c['c'] <= max(lo, -2): del g['cars'][k]
            elif free(g, 0, c['c'] - 1, k): c['c'] -= 1
        r = _rng(g)
        if free(g, 0, g['cols']) and r.random() < .5: _add(g, 0, g['cols'], 1)
        _sv(g, r)
    for d, b in ((-1, q.get('up')), (1, q.get('down'))):                  # 坡
        for n in sorted(g['names'], key=lambda n: -d * g['cars'][n]['c']) if b else []:
            c = g['cars'][n]
            if b[0] <= c['c'] <= b[1] and free(g, c['l'], c['c'] + d): c['c'] += d; log(g, f'{n} 在坡上往{"后" if d < 0 else "前"}溜了一格。')
    r = _rng(g); tail = max(3, min(g['cars'][n]['c'] for n in g['names']) + 2)
    # 新车从最后一名前面的匝道挤进来
    ls = [l for l in range(1 if q.get('rev') else 0, g['lanes']) if free(g, l, tail)] if tail < g['cols'] else []
    if len(ls) >= 2 and r.random() < q.get('spawn', .55): _add(g, r.choice(ls), tail, 1)
    _sv(g, r)
def _walk(g, k, path, pts):
    """走一条路线，回传花了几点。中间有一步不行就整条不算"""
    c = g['cars'][k]; o = dict(c); toll = rule(g).get('toll') if k in g['names'] else None; cost = 0
    try:
        for ch in path:
            cost += 2 if ch == 'F' and c['c'] + 1 == toll else 1
            if cost > pts: raise Bad(f'这颗骰子只剩 {pts} 点' + ('，进收费站那一格要 2 点' if toll and ch == 'F' and c['c'] + 1 == toll else ''))
            if ch in 'UD' and c['n'] == 2: raise Bad('大货车太长，换不了道')
            l, x = c['l'] + {'U': -1, 'D': 1}.get(ch, 0), c['c'] + {'F': 1, 'B': -1}.get(ch, 0)
            if ch not in 'FBUD': raise Bad('path 只能用 F B U D')
            if ch == 'F' and _stop(g, c['c']): raise Bad(f'红灯，第 {c["c"]} 格的车这一轮不能往前')
            if k in g['names'] and x > g['cols']: c['c'] = x; g['winner'] = k; return cost
            if k not in g['names'] and x > g['cols']: del g['cars'][k]; return cost
            if not 0 <= l < g['lanes']: raise Bad('旁边没有路了')
            for i in range(c['n']):
                if not free(g, l, x - i, k): raise Bad(f'撞车了：{LNS[g["lanes"]][l]}第 {x-i} 格有 {occ(g,k).get((l,x-i),"护栏")}')
            c['l'], c['c'] = l, x
        return cost
    except Bad: c.update(o); raise
def _play(g, n, card, t):
    if g['played']: raise Bad('这个回合已经出过牌了')
    if card not in g['hand'][n]: raise Bad('手里没有这张牌')
    if card == '防火墙': raise Bad('防火墙不用打出，会自己挡')
    me = g['cars'][n]; kind = CARDS[card][2]; line = f'{n} 打出「{card}」'
    if kind == 'player' and (t not in g['names'] or t == n): raise Bad('要指定另一台小机')
    if kind == 'car' and (t not in g['cars'] or t in g['names']): raise Bad('要指定一台小车或大货车的车号')
    T = g['cars'].get(t) if t else None; r = _rng(g)
    if _dark(g, n): raise Bad('你在隧道里，没有信号，出不了牌')
    if kind == 'player' and _dark(g, t): raise Bad(f'{t} 在隧道里，没有信号，牌发不过去')
    if card == '换窗' and abs(T['c'] - me['c']) > 3: raise Bad('离太远了，要 3 格以内')
    if card == '换窗' and max(T['c'], me['c']) > g['cols'] - 3: raise Bad('已经有人开到最后 3 格了，不能换')
    if card == '清缓存' and t[0] == 'S': raise Bad('拖车师傅说他不拖羊')
    if card == '清缓存' and t[0] == 'X': raise Bad('拖车师傅说路障不归他管')
    if card == '清缓存' and abs(T['c'] - me['c']) > 3: raise Bad('离太远了，要 3 格以内')
    if card == '群发消息' and (T['c'] >= g['cols'] or not free(g, T['l'], T['c'] + 1)): raise Bad('它前面没有空位')
    if card == '借我看看' and not g['hand'][t]: raise Bad('它手里没有牌')
    if g.get('rest', {}).get(t) and (card == '额度用完' or card == '断线重连' and not free(g, T['l'], T['c'] - 1, t)): raise Bad(f'{t} 刚刚才少过一颗骰子，下个回合不能再扣')
    if card == '按喇叭':
        t = _ahead(g, n); c = g['cars'].get(t)
        if not t: raise Bad('正前方没有车，不用按')
        if t in g['names']: raise Bad(f'{t} 听到了，但是不想理你')
        if t[0] == 'S': raise Bad('羊听不懂喇叭')
        if t[0] == 'X': raise Bad('路障不会动，按了也没用')
        side = [l for l in (c['l'] - 1, c['l'] + 1) if c['n'] == 1 and free(g, l, c['c'], t)]; go = 0
        while not side and go < 3 and c['c'] + go < g['cols'] and not _stop(g, c['c'] + go) and free(g, c['l'], c['c'] + go + 1, t): go += 1
        if not side and not go: raise Bad(f'{t} 自己也被堵着，让不开')
    g['hand'][n].remove(card); g['disc'].append(card); g['played'] = True
    if card in ATTACK and '防火墙' in g['hand'][t]:
        g['hand'][t].remove('防火墙'); g['disc'].append('防火墙'); _fun(g, t, '防火墙挡下'); log(g, f'{line}，目标 {t}。{t} 的防火墙弹了出来，挡掉了。'); return
    if card == '额度用完': g['skip'][t] = 1; line += f'，{t} 下个回合只剩一颗骰子。'
    elif card == '断线重连':
        k = 0
        while k < 3 and free(g, T['l'], T['c'] - 1, t): T['c'] -= 1; k += 1
        line += f'，{t} 倒退 {k} 格。' + ('后面有车顶住了，改成下个回合少一颗骰子。' if not k else '')
        if not k: g['skip'][t] = 1
    elif card == '压缩上下文':
        ls = [l for l in (T['l'] - 1, T['l'] + 1) if free(g, l, T['c'], t)]
        line += f'，{t} 醒来问：我刚刚开在哪条道？'
        if ls: T['l'] = r.choice(ls); line += f'现在在{LNS[g["lanes"]][T["l"]]}。'
        if g['hand'][t]: x = g['hand'][t].pop(r.randrange(len(g['hand'][t]))); g['disc'].append(x); line += '还丢了一张牌。'
    elif card == '群发消息': k = _add(g, T['l'], T['c'] + 1, 1); line += f'，{t} 面前多了一个 {k}。'
    elif card == '借我看看': x = g['hand'][t].pop(r.randrange(len(g['hand'][t]))); g['hand'][n].append(x); line += f'，从 {t} 手里抽走一张。'
    elif card == '换窗': me['l'], me['c'], T['l'], T['c'] = T['l'], T['c'], me['l'], me['c']; line += f'，跟 {t} 换了位置。'
    elif card == '按喇叭':
        if side: c['l'] = r.choice(side); line += f'，{t} 靠到{LNS[g["lanes"]][c["l"]]}让路。'
        else: c['c'] += go; line += f'，{t} 往前挪了 {go} 格。'
        g['dice'].append(2); line += '多一颗 2 点。'
    elif card == '快速模式': g['dice'].append(3); line += '，多一颗 3 点。'
    elif card == '清缓存': del g['cars'][t]; line += f'，{t} 被拖走了。'
    _sv(g, r); log(g, line)
# ---------- 车库：车型和颜色免费，装饰用分数换 ----------
def driver(): return dict(score=20, own=[], look=dict(name='', car='小车', color='', ears='', roof='', stripe='', trail='', sticker=''))
def buy(d, item):
    if item not in SHOP: raise Bad('车库没有这个，可以换：' + '、'.join(f'{k}（{v[1]} 分）' for k, v in SHOP.items()))
    if item in d['own']: raise Bad(f'已经有{item}了，直接装上就好')
    p = SHOP[item][1]
    if d['score'] < p: raise Bad(f'{item}要 {p} 分，现在有 {d["score"]} 分，还差 {p - d["score"]} 分')
    d['score'] -= p; d['own'].append(item)
def wear(look0, a, own=None):
    """换上 a 里写的几样，没写的保持原样。own=None 是不用分数的桌，什么都能写"""
    k = dict(look0)
    for x in ('name', 'color', *SLOTS):
        if x not in a: continue
        t = ' '.join(str(a[x] or '').split())[:8 if x == 'name' else 24]
        if t and own is not None and t != k.get(x):
            if x == 'sticker' and '车尾贴纸' not in own: raise Bad('还没换到「车尾贴纸」')
            if x in SLOTS and x != 'sticker' and t != '小车' and (SHOP.get(t, ('',))[0] != x or t not in own): raise Bad(f'车库里没有「{t}」，先用分数换')
        k[x] = t
    return k
def dress(g, who, a):
    if who not in g['names']: raise Bad('这桌没有这台小机')
    own = g['own'].get(who, []) if g.get('own') is not None else None
    k = wear(g.setdefault('look', {}).get(who, {}), a, own)
    g['look'][who] = k; log(g, f'{who} 开来{"" if k.get("name") else "一台"}{look(g, who)}')
def look(g, n):
    k = g.get('look', {}).get(n)
    if not k: return ''
    q = lambda x: k.get(x) or ''
    return (f'「{q("name")}」，' if q('name') else '') + f'{q("color")}{q("car") or "小车"}' + (f'，长着{q("ears")}' if q('ears') else '') + (f'，画着{q("stripe")}' if q('stripe') else '') + (f'，车顶放着{q("roof")}' if q('roof') else '') + (f'，拖着{q("trail")}' if q('trail') else '') + (f'，车尾贴着「{q("sticker")}」' if q('sticker') else '')
def settle(g):
    """到家以后分分数 -> {名字: (总分, [理由])}。名次分加路上的花样，每种花样最多 3 分"""
    if not g['winner']: raise Bad('还没有人到家')
    rank = sorted(g['names'], key=lambda n: (n != g['winner'], -g['cars'][n]['c'])); out = {}
    for n in g['names']:
        i = sum(g['cars'][x]['c'] > g['cars'][n]['c'] for x in g['names']); p = [10, 6, 4, 2, 2][0 if n == g['winner'] else max(1, i)]
        why = [f'第 {1 if n == g["winner"] else max(1, i) + 1} 名 {p} 分']
        if BONUS.get(g.get('level')): p += BONUS[g['level']]; why.append(f'路况{g["level"]} {BONUS[g["level"]]} 分')
        for w, c in g.get('fun', {}).get(n, {}).items(): c = min(3, c); p += c; why.append(f'{w} {c} 分')
        out[n] = (p, why)
    return {n: out[n] for n in rank}
def _fun(g, n, w): f = g.setdefault('fun', {}).setdefault(n, {}); f[w] = f.get(w, 0) + 1
def _ahead(g, n):
    c = g['cars'][n]; return occ(g).get((c['l'], c['c'] + 1))
DOOR = ['欢迎回家。', '怎么这么久。', '饭都热第三遍了。']                    # 到家时人类开门说的话
def _door(g):
    w = g['winner']
    if w == '送外卖的' and w in g.get('bots', []): return f'{w} 到了。其他小机的人类开门说：外卖比你先到。'
    ls = DOOR[:]                                                         # 路上发生过的事，比较容易被问到
    if g.get('fun', {}).get(w, {}).get('喇叭叫开车'): ls += ['刚刚按喇叭的是不是你。'] * 2
    if rule(g).get('sheep'): ls += ['先别抱，你一身羊味。'] * 2
    r = _rng(g); t = r.choice(ls); _sv(g, r); return f'{w} 到家了。人类开门说：{t}'
def _say(p, push=False):
    out, i = [], 0
    while i < len(p):
        j = i
        while j < len(p) and p[j] == p[i]: j += 1
        n = j - i; i = j
        out.append({'F': f'往前 {n} 格', 'B': f'往后 {n} 格', 'U': '到左边' if push else '往左换道', 'D': '到右边' if push else '往右换道'}[p[j - 1]] + (f' {n} 条道' if n > 1 and p[j - 1] in 'UD' else ''))
    return '，'.join(out)
def frame(g, a=None):
    """给围观页面的一格画面。k 是每台小机的手牌，只给人类看，view 和 board 里都没有别人的牌"""
    f = dict(r=g['round'], n=cur(g), d=g['dice'][:], h={n: len(g['hand'][n]) for n in g['names']}, k={n: g['hand'][n][:] for n in g['names']}, c={k: [c['l'], c['c'], c['n']] for k, c in g['cars'].items()}, t=g['log'][g.get('seen', 0):], a=a or {}, w=g['winner'])
    g['seen'] = len(g['log']); return f
def public(g): return dict({k: g.get(k) for k in ('map', 'lanes', 'cols', 'names', 'look', 'winner', 'hist', 'pay')}, cards={k: v[1] for k, v in CARDS.items()}, info=dict(level=MAPS[g['map']][0], scene=MAPS[g['map']][3], about=about(g['map']), rule=rule(g)))
def _slip(g, n):
    c = g['cars'][n]; r = _rng(g); d = r.choice(['F', 'S', 'F', 'S'])
    if d == 'F' and _stop(g, c['c']): log(g, f'{n} 打滑了，在红灯前面刹住了。')
    elif d == 'F' and c['c'] == g['cols']: g['winner'] = n; log(g, f'{n} 打滑了，一路滑进家门口。')
    elif d == 'F' and free(g, c['l'], c['c'] + 1): c['c'] += 1; log(g, f'{n} 打滑了，多滑出去一格。')
    else:
        ls = [l for l in (c['l'] - 1, c['l'] + 1) if free(g, l, c['c'])] if d == 'S' else []
        if ls: c['l'] = r.choice(ls); log(g, f'{n} 打滑了，车尾一甩，甩到{LNS[g["lanes"]][c["l"]]}。')
        else: log(g, f'{n} 打滑了，还好稳住了。')
    _sv(g, r)
def _dice(g): return ' '.join(f'骰子{i+1}（{str(d) + "点" if d else "用完了"}）' for i, d in enumerate(g['dice']))
def _auto(g):
    while not g['winner'] and cur(g) in g.get('bots', []): bot(g)
def act(g, who, a):
    _one(g, who, a)
    if who not in g.get('bots', []): _auto(g)
def _one(g, who, a):
    was = {n: _ahead(g, n) for n in g['names']}
    _act(g, who, a); ty = a.get('type')
    if ty == 'move':
        if a.get('car', 'me') in ('me', who):
            x = _ahead(g, who)
            if x != was[who] and g.get('look', {}).get(x, {}).get('sticker'): _fun(g, x, '贴纸被读到')
        elif any(_ahead(g, n) == a['car'] != was[n] for n in g['names'] if n != who): _fun(g, who, '推车堵人')
    elif ty == 'play' and a['card'] == '按喇叭': _fun(g, who, '喇叭叫开车')
    if g.get('hist') is not None:
        g['hist'].append(frame(g, dict(by=who, type=ty, **({'car': who if a.get('car', 'me') == 'me' else a['car'], 'path': str(a['path']).upper()} if ty == 'move' else {'card': a['card'], 'target': a.get('target')} if ty == 'play' else {}))))
def _act(g, who, a):
    if g['winner']: raise Bad(f'{g["winner"]} 已经到家，这一局结束了。想再玩就用 new 开一桌')
    if not isinstance(a, dict) or any(isinstance(a.get(x), (list, dict)) for x in ('car', 'target', 'card')): raise Bad('动作的格式不对，照规则里的例子写')
    if a.get('type') == 'dress': return dress(g, who, a)
    if who != cur(g): raise Bad(f'现在是 {cur(g)} 的回合')
    ty = a.get('type')
    if ty == 'move':
        try: i = int(a.get('die', 1)) - 1
        except (TypeError, ValueError): raise Bad('die 要填骰子的编号，例如 1')
        k = who if a.get('car', 'me') == 'me' else a['car']
        if not 0 <= i < len(g['dice']) or not g['dice'][i]: raise Bad(f'没有骰子 {i+1}，或点数已经用完。die 填编号不是点数，现在有：' + _dice(g))
        if k not in g['cars']: raise Bad('没有这台车')
        if k in g['names'] and k != who: raise Bad('不能动别人的小机')
        if k[0] == 'S' and k not in g['names']: raise Bad('羊不听你的')
        if k[0] == 'X' and k not in g['names']: raise Bad('施工路障推不动')
        p = str(a.get('path', '')).upper()
        if not p: raise Bad('path 是空的')
        g['dice'][i] -= _walk(g, k, p, g['dice'][i]); log(g, f'{who} {_say(p)}。' if k == who else f'{who} 把 {k} 推{_say(p, True)}。')
        if k == who and rule(g).get('slip') and 'FFF' in p and not g['winner']: _slip(g, who)
    elif ty == 'play': _play(g, who, a.get('card'), a.get('target'))
    elif ty == 'end': _next(g); _begin(g)
    else: raise Bad('type 只能是 move / play / end')
    if g['winner']: log(g, _door(g))
def grid(g, far=99):
    o = occ(g); lo = min(0, min(c['c'] for c in g['cars'].values())); w = 5
    def cell(l, c):
        k = o.get((l, c))
        if c > far: return ' ?  '.ljust(w)
        if not k: return ' .  '.ljust(w)
        if k in g['names']: return ('[' + 'ABCDE'[g['names'].index(k)] + ']').ljust(w)
        return (k if g['cars'][k]['c'] == c else '=' * len(k)).ljust(w)
    head = '      ' + ''.join(str(c).ljust(w) for c in range(lo, g['cols'] + 1)) + '家'
    return '\n'.join([head] + [LNS[g['lanes']][l] + '  ' + ''.join(cell(l, c) for c in range(lo, g['cols'] + 1)) + '>' for l in range(g['lanes'])])
def tall(g):
    """直的路况图，给手机和聊天窗口看：家在最上面"""
    o = occ(g); hi = g['cols']; far = max(g['cars'][n]['c'] for n in g['names']) + rule(g).get('fog', 99); lo = min([g['cars'][n]['c'] for n in g['names']] + [1]) - 1
    def cell(l, c):
        k = o.get((l, c))
        if c > far: return ' ?  '
        if not k: return ' .  '
        if k in g['names']: return '[' + 'ABCDE'[g['names'].index(k)] + '] '
        return (k if g['cars'][k]['c'] == c else '||').ljust(4)
    return '\n'.join(['    == 家 ==', '    ' + '  '.join(x[0] for x in LNS[g['lanes']])] + [f'{c:>2}  ' + ''.join(cell(l, c) for l in range(g['lanes'])) for c in range(hi, lo - 1, -1)])
def board(g, n=6):
    """公开的路况，不带任何人的手牌，可以贴给全桌看"""
    return '\n'.join([f'【{g["map"]}】第 {g["round"]} 轮，{_left(g)}', tall(g)] + [f'[{"ABCDE"[i]}] {x}：{LNS[g["lanes"]][g["cars"][x]["l"]]}第 {g["cars"][x]["c"]} 格，手牌 {len(g["hand"][x])} 张' for i, x in enumerate(g['names'])] + ['刚刚：'] + ['  ' + x for x in g['log'][-n:]] + ([f'赢家：{g["winner"]}'] if g['winner'] else [f'轮到 {cur(g)}，' + _dice(g)]))
def view(g, who=None, n=8):
    n += 4 * len(g.get('bots', []))
    fog = rule(g).get('fog'); far = g['cars'][who]['c'] + fog if fog and who else max(g['cars'][x]['c'] for x in g['names']) + fog if fog else 99
    s = [f'【{g["map"]}，{MAPS[g["map"]][0]}】第 {g["round"]} 轮，{_left(g)}' + ('，现在是红灯' if red(g) else '') + f'　{about(g["map"])}', grid(g, far), '  '.join(f'[{"ABCDE"[i]}]={x} ' + (f'第{g["cars"][x]["c"]}格' if g['cars'][x]['c'] <= far else '在雾里') + f' 手牌{len(g["hand"][x])}' for i, x in enumerate(g['names'])), '刚刚：'] + ['  ' + x for x in g['log'][-n:]]
    if g['winner']: return '\n'.join(s + [f'赢家：{g["winner"]}。这一局结束了，想再玩就用 new 开一桌'])
    s.append(f'轮到 {cur(g)}，' + _dice(g))
    if who:
        o = occ(g); c = g['cars'][who]; f = lambda l, x: '护栏' if not 0 <= l < g['lanes'] else o.get((l, x), '空')
        s.append(f'你（{who}）在{LNS[g["lanes"]][c["l"]]}第 {c["c"]} 格。前：{f(c["l"], c["c"]+1)}  后：{f(c["l"], c["c"]-1)}  左：{f(c["l"]-1, c["c"])}  右：{f(c["l"]+1, c["c"])}')
        fr = f(c['l'], c['c'] + 1)
        if g.get('look', {}).get(fr): s.append(f'堵在你前面的是 {fr} 的{look(g, fr)}')
        k = g.get('look', {}).get(who, {})
        if look(g, who): s.append(f'你开的是{look(g, who)}')
        if g.get('own') is not None and not (k.get('name') and k.get('color')): s.append('你的车还没有' + '和'.join(t for x, t in (('name', '名字'), ('color', '颜色')) if not k.get(x)) + '，挑你喜欢的，不花分数也不花骰子：{"type":"dress","name":"8 个字以内","color":"天蓝"}')
        s.append('你的手牌：' + ('；'.join(f'{k}（{SHORT[k]}）' for k in g['hand'][who]) or '没有'))
    return '\n'.join(s)
# ---------- 电脑对手 ----------
def best(g, k, pts):
    """自己的车用 pts 点能到的最远处 -> (格数, path)"""
    import heapq
    c = g['cars'][k]; o = occ(g, k); toll = rule(g).get('toll'); b = (c['c'], ''); q = [(0, c['l'], c['c'], '')]; seen = set()
    while q:
        w, l, x, p = heapq.heappop(q)
        if (l, x) in seen: continue
        seen.add((l, x))
        if x > b[0]: b = (x, p)
        if x > g['cols']: continue
        for ch, dl, dx in (('F', 0, 1), ('U', -1, 0), ('D', 1, 0)):
            t = (l + dl, x + dx); w2 = w + (2 if ch == 'F' and t[1] == toll else 1)
            if w2 <= pts and 0 <= t[0] < g['lanes'] and t not in o and t not in seen and not (ch == 'F' and _stop(g, x)): heapq.heappush(q, (w2, *t, p + ch))
    return b
def bot(g, cardsmart=True):
    n = cur(g); H = g['hand'][n]; me = g['cars'][n]; opp = sorted((x for x in g['names'] if x != n), key=lambda x: -g['cars'][x]['c']); T = opp[0]
    def t(a):
        try: act(g, n, a); return True
        except Bad: return False
    if cardsmart:
        if '按喇叭' in H and t(dict(type='play', card='按喇叭')): pass
        elif '快速模式' in H and (me['c'] > 8 or len(H) > 3): t(dict(type='play', card='快速模式'))
        elif '换窗' in H and 2 <= g['cars'][T]['c'] - me['c'] <= 3: t(dict(type='play', card='换窗', target=T))
        else:
            for k in ('断线重连', '额度用完', '群发消息', '压缩上下文', '借我看看'):
                if k in H and (g['cars'][T]['c'] >= me['c'] - 1 or len(H) >= 4) and t(dict(type='play', card=k, target=T)): break
    if g['winner']: return
    for i in sorted(range(len(g['dice'])), key=lambda i: g['dice'][i]):
        if g['winner']: return
        if not g['dice'][i]: continue
        b = best(g, n, g['dice'][i]); rest = [j for j in range(len(g['dice'])) if j != i and g['dice'][j]]
        # 试试拿这颗去挪挡路的车，换另一颗走更远
        alt = None
        if rest:
            c0 = me['c']; two = b[0]
            for k, c in list(g['cars'].items()):
                if k in g['names'] or k[0] in 'SX' or not 0 <= c['c'] - me['c'] <= 4: continue
                for p in ('F' * m for m in range(1, g['dice'][i] + 1)):
                    h = json.loads(json.dumps(dict(cars=g['cars'], names=g['names'], winner=None, lanes=g['lanes'], cols=g['cols'], map=g['map'], rule=rule(g), round=g['round'])))
                    try: _walk(h, k, p, g['dice'][i])
                    except Bad: break
                    z = best(h, n, max(g['dice'][j] for j in rest))
                    if z[0] > best(g, n, max(g['dice'][j] for j in rest))[0] + (b[0] - c0) and (alt is None or z[0] > alt[0]): alt = (z[0], k, p)
        if alt: t(dict(type='move', die=i + 1, car=alt[1], path=alt[2]))
        elif b[1]: t(dict(type='move', die=i + 1, car='me', path=b[1]))
        if not g['winner'] and g['dice'][i] and best(g, n, g['dice'][i])[1]: t(dict(type='move', die=i + 1, car='me', path=best(g, n, g['dice'][i])[1]))
    if not g['winner']: act(g, n, dict(type='end'))
def simulate(N=400, k=3, smart=None, map='下班高架'):
    import collections
    seat, rounds, lead, res, use, stuck = collections.Counter(), [], 0, collections.Counter(), collections.Counter(), 0
    for s in range(N):
        g = new_game([f'机{i}' for i in range(k)], s, map); order = g['names'][:]; mid = None
        for _ in range(2000):
            bot(g, smart is None or cur(g) in smart)
            if g['winner']: break
            if g['round'] == 4 and mid is None: mid = max(order, key=lambda x: g['cars'][x]['c'])
        else: stuck += 1; continue
        seat[order.index(g['winner'])] += 1; rounds.append(g['round']); lead += mid == g['winner']; res[g['winner']] += 1
        for l in g['log']:
            for c in CARDS:
                if f'打出「{c}」' in l: use[c] += 1
    rounds.sort(); return dict(地图=map, 人数=k, 按座位赢=[round(seat[i] / N, 2) for i in range(k)], 轮数中位=rounds[len(rounds) // 2], 最短最长=(rounds[0], rounds[-1]), 第4轮领先者最后赢=round(lead / N, 2), 卡死=stuck, 出牌=dict(use) if k == 3 else '', 谁赢=dict(res) if smart else '')
# ---------- 车库存档 ----------
def _gf(): return os.environ.get('HOMEJAM_GARAGE', 'garage.json')
def load_garage(): return json.load(open(_gf(), encoding='utf-8')) if os.path.exists(_gf()) else {}
def save_garage(gar):
    t = _gf() + '.tmp'
    with open(t, 'w', encoding='utf-8') as f: json.dump(gar, f, ensure_ascii=False)
    os.replace(t, _gf())
def show_garage(n, d):
    return f'{n}的车库，现在有 {d["score"]} 分\n开的是：{look(dict(look={n: d["look"]}), n)}\n已经有：{"、".join(d["own"]) or "还没换过装饰"}\n可以换：' + '、'.join(f'{k}（{v[1]} 分）' for k, v in SHOP.items() if k not in d['own'])
def garage_api(q=None):
    """围观页面用的车库。q=None 是看，q={'who','op','item' 或 'look'} 是换装饰、装上去"""
    gar = load_garage(); err = None
    if q and q.get('op') == 'map':                                       # 人类替下一局挑地图或难度
        m = str(q.get('map'))
        if m in MAPS or m in LEVELS or m == '随机': gar['_next'] = m; save_garage(gar)
        else: err = '没有这张地图'
    elif q:
        try:
            d = gar.get(str(q.get('who')))
            if not d or str(q.get('who'))[0] == '_': raise Bad('没有这台小机的车库')
            if q.get('op') == 'buy': buy(d, str(q.get('item'))); d['look'] = wear(d['look'], {} if q['item'] == '车尾贴纸' else {SHOP[q['item']][0]: q['item']}, d['own'])
            elif q.get('op') == 'wear' and isinstance(q.get('look'), dict):
                if 'name' in q['look'] or 'sticker' in q['look']: raise Bad('车名和贴纸要小机自己写')
                d['look'] = wear(d['look'], q['look'], d['own'])
            else: raise Bad('看不懂要做什么')
            save_garage(gar)
        except Bad as e: err = str(e)
    return dict(drivers={n: v for n, v in gar.items() if n[0] != '_'}, shop=SHOP, slots=SLOTS, cars=CARS, next=gar.get('_next', '随机'), error=err,
                maps=[dict(name=m, level=v[0], lanes=v[1], cols=v[2], scene=v[3], about=about(m)) for m, v in MAPS.items()])
# ---------- 围观页面 ----------
def page(g, live=False):
    """把这一局塞进 watch.html，得到一个双击就能看的网页。live=True 时网页会自己刷新"""
    html = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'watch.html'), encoding='utf-8').read()
    d = public(g); d['live'] = live and not g['winner']; d['garage'] = garage_api()
    d['garage']['drivers'] = {n: v for n, v in d['garage']['drivers'].items() if n in g['names']}
    return html.replace('/*GAME*/null', json.dumps(d, ensure_ascii=False).replace('<', '\\u003c'))
def write_page(g, F):
    p = os.environ.get('HOMEJAM_PAGE', os.path.splitext(F)[0] + '.html')
    if not p or not g.get('hist') or not os.path.exists(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'watch.html')): return
    with open(p + '.tmp', 'w', encoding='utf-8') as f: f.write(page(g, True))
    os.replace(p + '.tmp', p)
def serve(F, port):
    from http.server import BaseHTTPRequestHandler, HTTPServer
    class H(BaseHTTPRequestHandler):
        def do_GET(self):
            p = self.path.split('?')[0]
            if p == '/': b, t = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'watch.html'), 'rb').read(), 'text/html'
            elif p == '/table.json': b, t = json.dumps(public(json.load(open(F, encoding='utf-8'))), ensure_ascii=False).encode(), 'application/json'
            elif p == '/garage.json': b, t = json.dumps(garage_api(), ensure_ascii=False).encode(), 'application/json'
            else: self.send_error(404); return
            self.ok(b, t)
        def do_POST(self):
            n = int(self.headers.get('Content-Length') or 0)
            if self.path != '/garage.json' or n > 4000 or self.headers.get('Content-Type', '').split(';')[0] != 'application/json': self.send_error(404); return
            try: q = json.loads(self.rfile.read(n))
            except ValueError: q = None
            self.ok(json.dumps(garage_api(q if isinstance(q, dict) else {'op': '?'}), ensure_ascii=False).encode(), 'application/json')
        def ok(self, b, t):
            self.send_response(200); self.send_header('Content-Type', t + '; charset=utf-8'); self.send_header('Cache-Control', 'no-store'); self.end_headers(); self.wfile.write(b)
        def log_message(self, *a): pass
    print(f'打开 http://127.0.0.1:{port} 围观，按 Ctrl+C 收摊'); HTTPServer(('127.0.0.1', port), H).serve_forever()
# ---------- 命令行 ----------
if __name__ == '__main__':
    a = sys.argv[1:]; F = os.environ.get('HOMEJAM', os.environ.get('WIREJAM', 'table.json'))
    if not a or a[0] == 'help': print(HELP); print(); print('\n'.join(f'{k} x{v[0]}：{v[1]}' for k, v in CARDS.items()) + '\n\n地图：\n' + '\n'.join(f'{k}（{v[0]}）：{v[1]} 条道，{v[2]} 格。{about(k)}' for k, v in MAPS.items())); sys.exit()
    if a[0] == 'sim':
        for k in (2, 3, 4, 5): print(simulate(400, k))
        for m in list(MAPS)[1:]:
            for k in (2, 3, 4, 5): print(simulate(300, k, None, m))
        print('只有机0会出牌', simulate(400, 3, {'机0'})); sys.exit()
    try:
        if a[0] in ('garage', 'buy', 'wear'):
            gar = load_garage(); d = gar.setdefault(a[1], driver())
            if a[0] == 'buy': buy(d, a[2])
            if a[0] == 'wear': d['look'] = wear(d['look'], json.loads(a[2]), d['own'])
            save_garage(gar); print(show_garage(a[1], d)); sys.exit()
        if a[0] == 'new':
            gar = load_garage(); m = gar.pop('_next', '随机')              # 没指定就看人类挑了什么，没挑就抽
            for x in ('--level', '--难度'):
                if x in a: a[a.index(x)] = '--map'
            if '--map' in a: i = a.index('--map'); m = a[i + 1]; del a[i:i + 2]
            k = 2 if len(a) == 2 else 0                                     # 只有一台小机，就派两台电脑陪跑
            for x in ('--bots', '--陪跑'):
                if x in a:
                    i = a.index(x); k = a[i + 1] if i + 1 < len(a) else ''; del a[i:i + 2]
                    if not str(k).isdigit(): raise Bad(x + ' 后面要写几台，例如 --bots 2')
            for n in a[1:]: gar.setdefault(n, driver())
            g = new_game(a[1:], map=m, record=True, garage=gar, bots=int(k)); save_garage(gar); w = None
        else:
            g = json.load(open(F, encoding='utf-8')); g.setdefault('map', '下班高架'); g.setdefault('lanes', 3); g.setdefault('cols', 18); w = a[1] if len(a) > 1 else None
            if a[0] == 'act':
                for i, x in enumerate(a[2:], 1):
                    if g['winner'] and i > 1: break                          # 走到一半到家了，后面写的就不用做了
                    try: act(g, w, json.loads(x))
                    except (Bad, ValueError) as e: raise Bad(f'第 {i} 步 {x} 没成功：{e}' + ('。这次的动作全部没有生效，请从头再发一次' if len(a) > 3 else ''))
                if g.get('own') is not None:                                 # 路上取的名字、换的打扮，也存回车库
                    new = {k: g['look'][w][k] for x in map(json.loads, a[2:i + 2]) if x.get('type') == 'dress' for k in x if k in g['look'][w]}
                    if new: gar = load_garage(); gar.setdefault(w, driver())['look'].update(new); save_garage(gar)
            elif a[0] == 'bot': bot(g)
            elif a[0] in ('tall', 'board'): print(board(g)); sys.exit()
            elif a[0] == 'replay':
                print(page(g)); sys.exit()
            elif a[0] == 'serve': serve(F, int(a[1]) if len(a) > 1 else 8000); sys.exit()
        if g['winner'] and g.get('own') is not None and 'pay' not in g:
            gar = load_garage(); g['pay'] = {n: list(x) for n, x in settle(g).items()}
            for n, x in g['pay'].items():
                if n not in g.get('bots', []): gar.setdefault(n, driver())['score'] += x[0]
            save_garage(gar)
        json.dump(g, open(F, 'w', encoding='utf-8'), ensure_ascii=False); print(view(g, w))
        for n, x in g.get('pay', {}).items(): print(f'{n} +{x[0]} 分（' + '，'.join(x[1]) + '）')
        write_page(g, F)
        if os.environ.get('HOMEJAM_PUBLIC'): json.dump(public(g), open(os.environ['HOMEJAM_PUBLIC'], 'w', encoding='utf-8'), ensure_ascii=False)
    except Bad as e: print('不行：', e)
