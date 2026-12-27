// Own memory hints, one short picture per kanji. Written for this app, not copied from anywhere.
window.HINTS = {};
const addHints = s => { for (const line of s.trim().split('\n')) window.HINTS[line[0]] = line.slice(2); };
addHints(`
日 A window with the sun in it: one pane per half of the day.
一 A single stroke: one.
国 A jewel locked inside walls: a country guards its treasure.
人 Two legs walking: a person.
年 A slash over a drying rack: hang the harvest once a year.
大 A person with arms stretched wide: "this big!"
十 One across, one down: every finger crossed, ten.
二 Two strokes: two.
本 A tree with a mark at its root: the origin, and books grow from it.
中 A stick straight through a box: right in the middle.
長 Long hair streaming in the wind.
出 One mountain stacked on another, pushing out of the ground.
三 Three strokes: three.
時 The temple bell rings by the sun: that is the time.
行 A crossroads: go.
見 A big eye on two legs: walking around to see.
月 A crescent moon with two clouds across it.
後 Stepping slowly, dragging a thread: you fall behind.
前 A knife cutting meat on the table in front of you.
生 A sprout pushing up out of the soil: life.
五 Count the lines of a crossed bundle: five.
間 Sun peeking through a gate: the space between.
上 A mark standing above the ground line.
東 The sun rising behind a tree: east.
四 A window with two curtains: four corners.
今 A roof over one moment: now.
金 Nuggets buried under a mountain roof: gold.
九 A bent arm with a hook: one short of ten, nine.
入 A tent flap: duck your head and enter.
学 A child under a roof with sparks above the head: studying.
高 A tall tower with a roof, windows and a door.
円 A ticket window where you pay in yen.
子 A baby with a big head and arms out.
外 Fortune telling at evening is done outside.
八 Two strokes splitting apart, wide at the bottom like Mount Fuji: eight.
六 A lid on top of legs spread out: six.
下 A mark hanging below the ground line.
来 A tree heavy with rice: harvest time has come.
気 Steam rising: spirit, mood, air.
小 A stick with two tiny crumbs: little.
七 A seven turned upside down with a tail.
山 Three peaks: a mountain.
話 Words coming off the tongue: talk.
女 A woman sitting with crossed legs.
北 Two people back to back: they turn their backs to the cold north.
午 Like a cow (牛) with its horn cut off: the noon nap.
百 One over white: a hundred.
書 A brush held over paper: write.
先 Legs running ahead with the head first: before, ahead.
名 In the evening dark you call your name with your mouth.
川 Three lines of flowing water: a river.
千 A slash on top of ten: a thousand.
水 A stream splashing to both sides: water.
半 A cow split down the middle: half.
男 Power in the rice field: a man at work.
西 A bird settling into its nest as the sun sets in the west.
電 Lightning flashing out of a rain cloud: electricity.
校 A tree where people mingle: the school yard.
語 My own words (言 + 吾 "I"): language.
土 A sprout on the ground: soil.
木 A trunk with branches and roots: a tree.
聞 An ear at the gate: listening.
食 A roof over good food: eat.
車 A cart seen from above: axle and two wheels.
何 A person carrying something in a box: "what is it?"
南 A warm tent with the flap open to the south.
万 A scorpion waving its tail: ten thousand of them.
毎 A mother with a hat: she is there every day.
白 A drop of light on the sun: white.
天 The line above a big person: the heavens.
母 A mother's chest, two drops of milk.
火 A flame with two sparks: fire.
右 The hand that feeds the mouth: right.
読 Words for sale: you read them.
友 Two hands reaching for each other: friends.
左 The hand holding the carpenter's square (工): left.
休 A person leaning on a tree: rest.
父 Two crossed axes: dad chopping wood.
雨 Drops falling from a cloud under the sky: rain.
`);
addHints(`
会 People saying things under one roof: a meeting.
同 One mouth under one cover: everyone says the same.
事 A hand gripping a brush and a board: a matter to handle.
自 A nose: people point at theirs to say "me, myself".
社 An altar on the soil: the village shrine where the group meets.
発 Feet bursting into a run: departure.
者 An old man in the sun: that someone over there.
地 Soil that "is": the ground.
業 A rack of heavy work on top of a tree: business.
方 A signpost pointing one way: direction.
新 Stand by a tree with an axe: freshly cut wood is new.
場 Sunrise over open soil: a place.
員 A mouth on a shell (money): a paid member of staff.
立 A person planted on the ground: stand.
開 Two hands lifting the bar off a gate: open.
手 A palm with fingers: hand.
力 A flexed arm: power.
問 A mouth at the gate asking: a question.
代 A person standing by a stake: a substitute post.
明 Sun and moon together: bright.
動 Putting power into something heavy makes it move.
京 A tall gate tower with a roof: the capital.
目 An eye turned upright.
通 Traffic using the road: pass through.
言 Sound lines rising from a mouth: say.
理 Cutting a jewel along its lines, like village fields: logic.
体 A person's base (本): the body.
田 A field split into four: rice field.
主 A flame on a lamp stand: the master of the house.
題 What is right at the head of the page: the topic.
意 The sound of your heart: what you mean.
不 A bird that cannot get past the ceiling: not.
作 A person cutting and shaping: make.
用 A wooden pail, always in use.
度 Hands counting twenty under a roof: degrees, times.
強 A bow plus a tough insect: strong.
公 Splitting private things open for all: public.
持 A hand holding a temple offering: hold.
野 Open land beyond the village: plains.
以 A person with a tool in hand: by means of.
思 What the heart turns over in its field: think.
家 A pig under a roof: a house.
世 Three tens joined: thirty years, one generation.
多 Evening after evening: many.
正 Stop exactly on the line: correct.
安 A woman under a roof at ease: relaxed, safe.
院 A complete building on the hill: institution.
心 A heart with three drops.
界 A border squeezed between the fields: world.
教 Teaching filial duty with a tapping stick.
文 A crossed pattern on a page: writing.
元 Two over legs: the head, where things begin.
重 A thousand villages' worth: heavy.
近 An axe on the road: only an axe-swing away, near.
考 An old person with a bent stick, thinking it over.
画 A frame drawn around a picture.
海 Water, every drop of it: the sea.
売 A samurai puts his legs under the cover: selling out.
知 Words that fly like a dart: you know it.
道 The head leads along the road: the way.
集 Birds flocking onto a tree: gather.
別 A knife cuts the parcel apart: separate.
物 A cow you must not lose: a thing of value.
使 A person sent out as an officer: use, send.
品 Three boxes stacked: goods.
計 Saying numbers up to ten: count, plan.
死 A spoon beside bare bones: death.
特 One special bull at the temple.
私 Grain I keep for my private use: me.
始 A woman on a platform: the ceremony begins.
朝 Sun rising between grass while the moon is still up: morning.
運 An army on the road: carry.
終 The winter end of the thread: finish.
台 A block with a mouth-shaped base: a stand.
広 A big roof with almost nothing under it: wide.
住 A person who is master of a place lives there.
真 Ten eyes on a tool: true.
有 A hand holding meat: you have it.
口 An open mouth.
少 A little with one grain taken away: few.
町 Fields divided by a street: town.
料 Measuring rice with a dipper: the fee.
工 A carpenter's square: craft.
建 A brush taking long strides over a plan: build.
空 A hole that craft has hollowed out: empty, sky.
急 A hand grabbing while the heart races: hurry.
止 A footprint that stays put: stop.
送 Seeing someone off down the road under the sky.
切 A sword makes seven pieces: cut.
転 A car that "says" round and round: roll over.
研 Sharpening with a stone: polish.
足 A knee and a foot: leg.
究 Poking to the ninth depth of a hole: research.
楽 Bells on a wooden stand: music, fun.
起 You run to get up: rise.
着 A sheepskin pulled up to your eyes: wear.
店 A roof where someone sells fortunes: a shop.
病 Sick bed plus third-class health: ill.
質 Weighing money against axes: what it is made of.
待 Standing on the road by the temple: wait.
試 Saying it in the right style: a test.
族 People gathered under one flag with arrows: a clan.
銀 The metal that stops just short of gold: silver.
早 The sun just above the cross on a roof: early.
映 Sun lighting the centre: reflect, project.
親 Standing on a tree to watch for the child: parent.
験 Testing horses before buying: verification.
英 A flower in the middle of the grass: the finest, England.
医 An arrow in a box: the doctor's kit.
仕 A person serving a samurai: attend, work for.
去 Leaving your patch of soil: gone.
味 A mouth on something not yet tasted: flavor.
写 Handing a picture under a cover: copy.
字 A child under a roof learning letters.
答 Bamboo slips that fit the question: the answer.
夜 A person under a roof while evening falls: night.
音 A voice from a standing person in the sun: sound.
注 Water poured into the master's cup.
帰 Put down the knife, take the broom: home again.
古 What has passed through ten mouths: old.
歌 Singing with a wide yawning mouth.
買 A net full of money goes out: buy.
悪 A twisted heart: bad.
図 A sketch inside a frame: a map.
週 Going once round on the road: a week.
室 A room you arrive at under a roof.
歩 One foot stops, the other follows a little: walk.
風 An insect carried under a sail: wind.
紙 Threads pressed flat by the clan: paper.
黒 Soot from the fire under the village stove: black.
花 Grass that changes: a flower.
春 Three layers of growth under the sun: spring.
赤 A big fire: red.
青 A young sprout over the moon: blue green.
館 An official's building where they feed you: a hall.
屋 Where a body arrives to rest: a shop, a roof.
色 A person bent over another: colour in the face.
走 Arms swinging over a footprint: run.
秋 Grain the colour of fire: autumn.
夏 A person fanning with slow steps: summer.
習 Wings beating again and again over a white nest: practise.
駅 A horse with a ruler: the post station.
洋 Waves like a flock of white sheep: ocean.
旅 People following a flag: a trip.
服 A hand pressing clothes onto the body.
夕 Half a moon peeking out: evening.
借 A person asking for something from the past: borrow.
曜 The sun and a bird's feathers: each shining day.
飲 Food with a wide open mouth: drink.
肉 Ribs inside a cut of meat.
貸 Money handed to a substitute: lend.
堂 A grand hall on solid soil.
鳥 A bird with an eye and tail feathers.
飯 Food you eat again and again: a meal.
勉 Forcing your strength past the excuse: exertion.
冬 Feet dragging over ice: winter.
昼 The sun measured right above the horizon: midday.
茶 A person among grass and trees: picking tea.
弟 A little one winding cord, under two horns: younger brother.
牛 A head with horns: cow.
魚 A fish with head, body and tail fins.
兄 A big mouth on legs: the older brother who talks.
犬 A big one with a drop: the dog and its tongue.
妹 The woman not yet grown: younger sister.
姉 The woman who goes to market: older sister.
漢 Water, grass and a man: the people of the Han river.
`);
addHints(`
政 Tapping people into the correct line: politics.
議 Words about what is righteous: deliberation.
民 One ordinary clan with no crown: the people.
連 Cars in a line along the road: take along.
対 Measuring one text against another: face to face.
部 A standing speaker for one village district: a section.
合 A lid that fits its pot: fit together.
市 A banner under a roof: the market.
内 A person inside the frame: within.
相 An eye studying a tree eye to eye: each other.
定 Feet settled under a roof: decided.
回 A box spinning inside a box: a round, a time.
選 Picking the best on the road: elect.
米 Grains scattering from a stalk: rice.
実 A roof full of harvest: reality, the fruit of work.
関 The heaven-high bar on a gate: connection.
決 Water breaking through the bank: it is decided.
全 A jewel kept whole under a roof.
表 The outer side of a garment: surface.
戦 A simple spear fight: war.
経 Threads running through: the warp, a sutra, passing time.
最 Taking the sun itself: the utmost.
現 A jewel that you can see: present, appear.
調 Words going all round: tune, investigate.
化 A standing person turns into a sitting one: change.
当 A hit right on the mark.
約 A thread tied round a ladle: a promise.
首 A head with hair on top of a neck.
法 Water flowing away follows the law.
性 The heart you are born with: nature, sex.
要 A woman's waist, the centre she needs.
制 A knife trimming cloth to a pattern: a system.
治 Controlling water from a platform: reign, heal.
務 Striking hard with a halberd: a task.
成 A spear stroke that finishes it: become.
期 That moon again: a period.
取 A hand grabbing an ear: take.
都 Where all those someones live: the metropolis.
和 Grain for every mouth: harmony.
機 A wooden loom with how many threads: a machine.
平 A level balance with two weights: flat, even.
加 Strength plus voice: add.
受 One hand passes under a cover to another: receive.
続 Thread still being sold: it goes on.
進 A bird hopping forward down the road: advance.
数 A woman tapping and counting rice: number.
記 Words you keep for yourself: write down.
初 A knife's first cut into cloth: the first time.
指 The hand part that tastes the delicious: finger.
権 A big bird perched high on a tree: authority.
支 A hand holding up a branch: support.
産 Life born by a standing cliff: produce.
点 A fortune spot marked by fire: a point.
報 Happy news handed over: report.
済 Water made level: settled, paid.
活 Water on the tongue: lively.
原 A white spring under a cliff: the meadow, the origin.
共 Two pairs of hands together.
得 Going out at dawn and measuring what you won: gain.
解 A knife taking the horns off a cow: unravel, solve.
交 Legs crossed under a lid: mingle.
資 The money for next time: assets.
予 A shuttle passed on ahead of time: beforehand.
向 A window facing one way: toward.
際 A ritual on the hill: an occasion, the edge.
勝 Strength that lifts above the moon: victory.
面 A mask with eyes in the middle: face, surface.
告 A cow's mouth announcing: tell.
反 A hand pushing back against a cliff: against.
判 A knife splitting it in half: judgement.
認 Words you finally endure: admit.
参 Hair ornaments on a humble head: visiting a shrine.
利 A knife cutting grain: profit.
組 Threads piled together: a group.
信 A person standing by their words: trust.
在 A person staying on the soil: exist, be at.
件 A person and a cow: a case to settle.
側 A person next to the rule line: side.
任 A person carrying a load pole: responsibility.
引 A bow string drawn back: pull.
求 A hand reaching into water for something: request.
所 An axe by the door: that is the place.
次 Yawning while you wait, breath cold: next.
昨 A day just cut off: yesterday.
論 Words gathered into a volume: argument.
官 People under the official roof: a bureaucrat.
増 Soil piled on soil: increase.
係 A person holding the line of connection: in charge.
感 A heart struck: feeling.
情 The fresh blue of the heart: emotions.
投 A hand flinging a weapon: throw.
示 An altar showing the sign.
変 Unsteady feet: something changes, strange.
打 A hand hammering a nail: strike.
直 Ten eyes looking straight: direct.
両 Two sides of a balanced yoke: both.
式 Craft done by a marked post: ceremony, style.
確 A bird under a roof set on stone: certain.
果 Fruit sitting on top of a tree: result.
容 A valley under a roof holds a lot: contain.
必 A heart pierced by a stroke: it must be.
演 Skill flowing out like water: performance.
歳 Stopping to mark another harvest: a year of age.
争 Hands tugging one hook: contend.
談 Words by a warm fire: a chat.
能 A bear with claws: ability.
位 Where a person stands: rank.
置 A net set straight in place: put.
流 A baby carried off by the stream: flow.
格 Each tree has its own frame: status, standard.
疑 Standing with a dart, unsure which way: doubt.
過 Going too far down the road: overdo, pass.
局 A phrase squeezed under one body: a bureau.
放 Striking and sending it away: set free.
常 The cloth of every day: usual.
状 A dog by the plank shows how things are.
球 A jewel everyone wants: a ball.
職 Ear and voice at work: your post.
与 Passing something from hand to hand: give.
供 A person offering with both hands.
役 A person marching with a weapon: duty.
構 Timbers crossed again and again: structure.
割 A knife doing harm: split, ratio.
費 Money shot away like arrows: expense.
付 A person pressing something into a hand: attach.
由 A shoot rising out of a field: the reason why.
説 Words from an elder brother: explanation.
難 A bird in heavy grass is hard to catch: difficult.
優 A person who shares your sorrow: gentle, superior.
夫 A big man with a hairpin: husband.
収 A hand bringing in the harvest: take in.
断 An axe chopping the thread of rice: cut off.
石 A rock under a cliff: stone.
違 Leather soles going different ways: differ.
消 Water making the likeness vanish: put out.
神 The altar where lightning speaks: a god.
番 Grains sorted over the field, one by one: your turn.
規 What a grown man looks to: the standard.
術 The stem of the way you go: art, technique.
備 A person with tools ready.
宅 A roof with someone leaning inside: your home.
害 A mouth cursing under a roof: harm.
配 Kneeling by the sake jar to share it out.
警 Words that keep you in awe: warn.
育 A baby growing on good meat: raise.
席 A cloth spread under a roof: a seat.
訪 Words asking the way: call on someone.
乗 A person standing on top of a tree: ride.
残 A broken spear and bones: what remains.
想 The heart keeping an image: concept.
声 A chime struck by a samurai: voice.
念 What the heart holds now: a wish.
助 Lending extra strength: help.
労 Strength under burning lamps: labor.
例 A person lined up as a sample: example.
然 Dog meat on the fire: just as it is.
限 Stopped by the hill: the limit.
追 Running down the road after someone: chase.
商 A standing seller calling from the stall: trade.
葉 What each generation of tree grows: a leaf.
伝 A person passing on what was said: transmit.
働 A person in motion: work.
形 Frame and fine strokes: shape.
景 Sun over the capital: the view.
落 Grass and water dropping: fall.
好 A woman with her child: like, fond.
退 Stopping and going back down the road: retreat.
頭 A head like a bean on a neck.
負 A person bent over a shell of debt: lose, carry.
渡 Measuring your way across water: cross over.
失 Something slipping from a hand: lose.
差 A sheep made crooked by craft: difference.
末 The long line at the top of the tree: the end.
守 A hand on guard under the roof.
若 Fresh grass picked with the right hand: young.
種 Heavy grain kept for sowing: seed, kind.
美 A big fat sheep: beautiful.
命 An order spoken to a kneeling person: life, fate.
福 A full jar on the altar: blessing.
望 Gazing at the moon for one who is gone: hope.
非 Wings turned opposite ways: not.
観 A bird that watches closely: outlook.
察 Looking into the ritual under the roof: guess.
段 A weapon cutting steps in the rock: grade.
横 A yellow crossbar of wood: sideways.
深 Reaching down through water into the cave: deep.
申 Lightning stretching down: I humbly say.
様 A sheep by a tree, honoured: Mr or Ms, manner.
財 Talent turned into money: property.
港 Water where the lanes meet the sea: harbor.
識 Words, sound and spear mark it: tell apart.
呼 A mouth calling out.
達 A sheep reaching the end of the road: achieve.
良 A sieve that keeps the good grain.
候 A person watching with an arrow: season, climate.
程 How much grain is on display: extent.
満 Water filled up to both sides: full.
敗 Smashing the shell money: failure.
値 What a person straight up is worth: price.
突 A big thing bursting from a hole: stab, sudden.
光 A flame held over a kneeling person: light.
路 Where each foot goes: a path.
科 Measuring grain into sorts: a department.
積 Grain owed piling up: volume.
他 A person who is not this one: other.
処 Feet stopping at a stool: deal with.
太 Big with an extra drop: plump.
客 Each one who comes under the roof: guest.
否 A mouth saying "not": deny.
師 A leader with a banner: a master.
登 Feet climbing with an offering dish: ascend.
易 A lizard changing colour in the sun: easy.
速 A bundle rushed down the road: quick.
存 A child kept safe: it exists.
飛 Two wings flapping: fly.
殺 A weapon on a creature: kill.
号 A mouth calling out a number.
単 A single shield: simple.
座 Two people sitting on the soil under a roof.
破 Stone tearing skin: break.
除 Clearing the extra soil from the steps: remove.
完 The head is put under its roof: finished.
降 Feet coming down the hill: descend.
責 Money owed, pricking like thorns: blame.
捕 A hand seizing what grew: catch.
危 A person on a cliff edge: dangerous.
給 Thread handed out to fit each one: supply, salary.
苦 Old bitter grass: suffering.
迎 Meeting someone on the road and bowing: welcome.
園 A walled plot with soil and clothes drying: a park.
具 Hands holding a kettle: a tool.
辞 A sharp tongue says goodbye: resign, word.
因 A big person lying on a mat: the cause.
馬 A mane, a tail and four hooves: horse.
愛 A heart under cover that walks slowly away: love.
富 A full jar under a roof: wealth.
彼 A person over there in another skin: he.
未 A tree with the top branch still short: not yet.
舞 Feet stamping in two directions: dance.
亡 A person hiding behind a wall: gone.
冷 Ice by someone giving orders: cool.
適 Going the way that suits: fit.
婦 A woman with a broom: lady.
寄 Leaning in under a strange roof: draw near.
込 Entering the road all at once: crowded.
顔 A handsome lad's head: face.
類 Rice and heads sorted by kind.
余 Leftover grain under a small roof: too much.
王 Three levels joined by one line: the king.
返 Turning back on the road: return.
妻 A woman holding a broom: wife.
背 The north side of the body: the back, height.
熱 A round seed warmed on the fire: heat.
宿 A person on a mat under a roof: an inn.
薬 Grass that brings ease: medicine.
険 People crowding a steep hill: danger.
頼 A head leaning on a bundle: rely.
覚 Seeing under the school roof: memorize, wake.
船 A boat going down to the river mouth: ship.
途 The extra road still ahead: the way.
許 Words allowing a noon break: permit.
抜 A hand pulling a friend out: pull out.
便 A person who changes things for the better: convenient.
留 A field kept fenced: stay.
罪 Caught in a net for doing wrong: guilt.
努 A servant using all their strength: toil.
精 Rice polished until it shines: refined.
散 Tapping meat apart: scatter.
静 The blue calm after a fight: quiet.
婚 A woman wed at dusk: marriage.
喜 Drums and a singing mouth: rejoice.
浮 A child floating on water.
絶 A thread cut off at its colour: stop entirely.
幸 Escaping the shackles: happiness.
押 A hand pressing on armor: push.
倒 A person arriving head first: fall over.
等 Bamboo slips sorted at the temple: equal, and so on.
老 A bent person with long hair and a stick: old.
曲 A bent basket frame: bend, a tune.
払 A hand brushing coins away: pay.
庭 The open court under the eaves: garden.
徒 Going by foot, step by step.
勤 Hard strength on the yellow clay: diligence.
遅 A sheep plodding down the road: slow.
居 An old body sitting at home: reside.
雑 Nine kinds of birds in one tree: miscellaneous.
招 A hand waving someone over: beckon.
困 A tree boxed in cannot grow: trouble.
欠 A person yawning with something missing: lack.
更 Changing the night watch: again, grow late.
刻 A knife carving a sign: engrave.
賛 Two men agreeing to pay: approve.
抱 A hand wrapped round: embrace.
犯 A wild dog breaking the line: crime.
恐 A heart shaken by the drill: fear.
息 Breath from the nose over the heart.
遠 A long robe trailing down the road: far.
戻 A big one back through the door: return.
願 A head bowed toward the source: petition.
絵 Threads of colour meeting: a picture.
越 Running past a spear: go over.
欲 A valley-sized yawn wanting to be filled: desire.
痛 Sickness driving a spike through: pain.
笑 Bamboo swaying like a laughing person.
互 Two hooks locked together: each other.
束 A rope tied round a tree: bundle.
似 A person taken for another: resemble.
列 Bones cut and lined up: a row.
探 A hand feeling into a deep hole: search.
逃 Running off at a bad omen: escape.
遊 A child with a flag wandering the road: play.
迷 Scattered rice on the road: lost.
夢 What the covered eyes see in the evening: dream.
君 A hand with a staff and a mouth that commands: you, lord.
閉 A bar across the gate: closed.
緒 The end of the thread someone holds: beginning.
折 A hand with an axe: bend, break.
草 Early grass: grass.
暮 The sun sinking into the grass: evening.
酒 Liquid from the jar: sake.
悲 A heart pulled two ways: grief.
晴 Sun and blue: the sky clears.
掛 A hand hanging up a fortune stick: hang.
到 Arriving with a blade: reach.
寝 A hand laying the covers under the roof: lie down.
暗 Only sound, no sun: dark.
盗 Drooling over someone's plate: steal.
吸 A mouth reaching out: suck in.
陽 Sunrise on the hillside: sunshine.
御 Driving the carriage with respect: honorable.
歯 Teeth lined up in the mouth.
忘 The heart lets it die: forget.
雪 Rain you can sweep up: snow.
吹 A mouth puffing out: blow.
娘 A good young woman: daughter.
誤 Words given wrongly: mistake.
洗 Water running ahead of you: wash.
慣 A heart strung through like coins: get used to.
礼 A bow before the altar: manners.
窓 A hole where the mind looks out: window.
昔 Days piled over the sun: long ago.
貧 Money divided up until little is left: poverty.
怒 A slave's heart: anger.
泳 Water that goes on for ever: swim.
祖 The stacked tablets on the altar: ancestor.
杯 A wooden cup: cupful.
疲 Sickness down to the skin: exhausted.
皆 Everyone lined up saying it: all.
鳴 A bird with its mouth open: chirp.
腹 The body part that folds again and again: belly.
煙 Smoke rising from the fire over the soil.
眠 Eyes closed like an ordinary tired person: sleep.
怖 A heart behind a flapping cloth: scared.
耳 An ear with its lobe.
頂 The nail-head top of the head: summit, receive humbly.
箱 A bamboo box.
晩 The sun has excused itself: evening.
寒 Sitting on straw over ice under a roof: cold.
髪 Long strands a friend can braid: hair.
忙 A heart that has died of rushing: busy.
才 A shoot just breaking the ground: talent.
靴 Leather that changes your feet: shoes.
恥 The heart turns the ears red: shame.
偶 A person shaped like a doll: by chance, pair.
偉 A person who stands apart: admirable.
猫 An animal that says "meow" in the rice seedlings: cat.
幾 Two small threads by a spear: how many.
`);
