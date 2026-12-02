// Loomwords word list: plain common English words, 3 to 8 letters, written out
// here so the game needs no network and no download. WORDS is the Set the
// rules check every woven word against; WORD_LIST keeps the same words in one
// array for the hint solver and the board checker.
const WORDS_3 = `
ace act add age ago aid aim air ale all and ant ape apt arc are arm art ash ask
ate awe axe bad bag ban bar bat bay bed bee beg bet bib bid big bin bit bow box
boy bud bug bun bus but buy cab can cap car cat cod cog cop cow cry cub cue cup
cut dad dam day den dew did die dig dim dip dog dot dry ear eat eel egg ego elf
elm end era eve eye fan far fat fee few fig fin fir fit fix flu fly fog for fox
fun fur gag gap gas gem get gig gin god got gum gun gut guy ham has hat hay hen
her hey hid him hip his hit hog hot how hub hue hug hum hut ice ill ink inn ion
jam jar jaw joy jug jut keg ken key kid kin kit lab lad lag lap law lay leg let
lid lie lip lit log lot low mad man map mar mat may men met mix mop mud mug mum
nap net new nil nod nor not now nut oak oar oat odd off oil old one opt orb ore
our out owl own pad pal pan par pat paw pay pea pen per pet pie pig pin pit ply
pod pop pot pry pub pup put rag ram ran rat raw ray red rib rid rig rim rip rob
rod rot row rub rug rum run rut sad sag sap sat saw say sea see set sew shy sir
sis sit six ski sky sly sob sod son sow soy spa spy sty sub sun tab tag tan tap
tar tea ten the tie tin tip toe ton top tow toy try tub tug two use van vat vet
via vow war was wax way web wed wet who why wig win wit wok won wow yam yap yaw
yes yet you zip zoo
`;

const WORDS_4 = `
able acid acre aged aide aims airy aloe also alto amid anew apex arch area army
aunt aura auto away axis axle baby back bail bait bake bald ball band bang bank
bare bark barn base bash bath bead beak beam bean bear beat beef been beer beet
bell belt bend bent best beta bets bike bill bind bird bite blew blow blue blur
boar boat body boil bold bolt bomb bond bone book boom boot bore born boss both
bout bowl bulk bull bump burn bury bush bust busy butt buzz cafe cage cake calf
call calm came camp cane cape caps care carp cart case cash cast cave cell cent
chap char chat chef chew chief chin chip chop cite city clad clam clan clap claw
clay clip club clue coal coat code coil coin cold colt comb come cone cook cool
cope copy cord core cork corn cost cozy crab crew crib crop crow cube cuff cult
cure curl curt cusp cute dale damn damp dare dark darn dart dash data date dawn
daze dead deaf deal dear debt deck deed deem deep deer dell demo dent deny desk
dial dice died diet dime dine ding dirt dish dive dock does doll dome done door
dose dots dove down doze drab drag drew drip drop drum duck dude duet dull dumb
dump dune dusk dust duty each earl earn ears ease east easy eats echo edge edit
eels eggs elms else emit ends epic eras even ever evil exam exit eyes face fact
fade fail fair fake fall fame fare farm fast fate fawn fear feat feed feel feet
fell felt fence fern ferry figs file fill film find fine fins fire firm fish fist
fits five fizz flag flap flat flaw flea fled flee fleet flesh flex flew flip flow
foam foil fold folk fond font food fool foot ford fore fork form fort foul four
fowl free fret frog from fume fund funk fuss fuzz gain gala gale game gape gaps
garb gasp gate gave gaze gear gems gene gent germ gets gift gild gill gilt girl
give glad glam glen glow glue glut gnat goal goat gods gold golf gone gong good
gore gown grab gram gray grid grim grin grip grit grow grub gulf gull gulp gums
guns guru gush gust guts guys hail hair hale half hall halt hand hang hard harm
harp hash hate haul have hawk haze head heal heap hear heat heed heel held hell
helm help herb herd hero hers hick hide high hike hill hint hips hire hiss hits
hive hoax hold hole holy home hone honk hood hoof hook hoop hope horn hose host
hour howl huge hull hump hung hunt hurl hurt hush icon idea idle inch into iron
isle itch item jade jail jams jaws jazz jeans jerk jest jets jewel jobs join joke
jolt jots jump junk jury just keen keep kept keys kick kids kill kind king kiss
kite kith kits knee knew knit knot know lads lady laid lain lake lamb lamp land
lane laps lard lark lash lass last late laugh laws lays lazy lead leaf leak lean
leap left lend lens lent less liar lick lids lies life lift like lily limb lime
line link lion lips list lite live load loaf loan lock loft lone long look loom
loop loot lord lore lose loss lost lots loud love luck lull lump lung lure lurk
lush lust lute made mage maid mail main make male mall malt mama mane many maps
mare mark mars mart mask mass mast mate math maze mead meal mean meat meek meet
melt memo mend menu meow mere mess mice mick mids mild mile milk mill mime mind
mine mint mire miss mist mite moan mock mode mods mold mole molt monk mood moon
moor moot mope more morn moss most moth move much muck muff mugs mule mull muse
mush musk must mute mutt myth nabs nags nails name nape naps nark navy neat neck
need negs neigh nest nets news newt next nice nick nigh nine nips node nods none
nook noon norm nose nosy note noun nova nude null numb nuts oaks oars oats oath
oboe odds odor offs ogre oils oily okra omen omit once ones only onto onyx oops
ooze opal open opts oral orbs ores pace pack pact pads page paid pail pain pair
pale pall palm pane pang pant papa pare park part pass past path pats paws peak
pear peas peat peck peek peel peep peer pegs pelt pens pent perk pest pets pews
pick pies pike pile pine ping pink pins pint pion pipe pits pity pivot pixel
pizza place plain plan plane plant plate play plea plod plot plow ploy plug plum
plus pods poem poet poke pole poll pond pool poor pope pore pork port pose posh
post pots pout pram pray prep prey price pride prime print prior prize probe prod
prof prom prop pros proud prove prowl pry
`;

const WORDS_5 = `
about above abuse actor acute adapt added adder admit adopt adore adult after
again agent agile aging agree ahead alarm album alert alike alive allow alloy
alone aloud alpha alter amber amend amino amuse anchor anger angle angry angst
ankle apart apple apply apron arena argue arise armor aroma array arrow aside
askew asset atlas atom attic audio audit avail avoid awake award aware awful
awkward bacon badge bagel baked baker balm bamboo banana banjo banks bases basic
basin basis bass batch baton beach beads beams beans beard beast beech before
began begin begun behalf behave behind being belief bells below bench berry berth
beside better beyond bible birds birth bites bitter black blade blame blank blast
blaze bleak blend bless blind blink bliss block blond blood bloom blown blues
blush board boast boats bonus boost brace brag braid brain brake branch brand
brave bread break breath breeze brick bride brief bright bring broad broke bronze
brook broom broth brown brush bubble bucket budget build built bunch burden burst
cabin cable camel camera canal candle canvas capital captain capture career carpet
catch cattle cause cease ceiling center chain chair chalk chance change channel
chaos chapter charge charity chart chase cheap check cheese chest chicken chief
child chill choice choose church circle civil claim class clean clear clerk
clever click cliff climb clinic clock close cloth cloud coach coal coast coat
coffee collar collect college color comfort comic command comment common company
compare compete complete complex compose concert conduct confirm congress connect
consent consider consist constant contact contain content contest context contract
control convert couch cough could count country couple course court cover crack
craft crash crazy cream create credit creek crime crisis critic cross crowd crown
crude cruel crush current curtain curve custom cycle daily damage dance danger
decide defeat defend define degree delay delete delight deliver demand depend
deposit depth deputy derive desert design detail detect develop device devil
devote differ dinner direct dirty dozen draft drain drama drape dread dream dress
drift drill drink drive drone droop drown drunk during eagle early earth effect
effort eight either elbow elder elect eleven elite empty enemy enjoy enough enter
entire entry equal error escape essay event every exact except excess excite
excuse exist expand expect expert explain export expose express extend extra
fabric factor failed fairly fallen family famous fancy farmer fashion father faucet
fault fearful feather feature federal feeble feeling fellow fence fever fewest
fibre fiction field fierce fifteen fifth fifty fight figure finger finish first
flame flash flight float flood floor focus follow force forest forget forth forty
forum freeze friend front frost frown fruit future garden gather gentle giant
glance glass global glory glove grace grade grain grand grant grape graph grasp
grass great green greet grief gross group guard guess guest guide habit happy
heart heavy hello hence herds
`;

const WORDS_6 = `
absent accent accept access accuse across action active actual advice advise
affair affect afford afraid against almost amount ancient animal announce annual
another answer antique anxiety anxious around arrange arrest arrive asleep aspect
assess assign assist assume assure athlete attack attain attempt attend author
autumn avenue average banana
`;

export const WORD_LIST = [...new Set(
  (WORDS_3 + WORDS_4 + WORDS_5 + WORDS_6).split(/\s+/).filter(Boolean),
)];
export const WORDS = new Set(WORD_LIST);
export const MIN_WORD = 3;
export const MAX_WORD = 8;

