/* ==========================================================================
   📚 FunWords - Comprehensive English Dictionary, IPA Phonetics & Spellcheck
   Prevents false-positive typo suggestions on valid English words and
   generates accurate IPA transcriptions offline & online.
   ========================================================================== */

// 1. Rich Vocabulary Dictionary (with exact IPA, Vietnamese meaning, Emoji, Example)
const RICH_DICTIONARY = {
  // --- People, Family & Jobs ---
  people: { ipa: '/ˈpiː.pəl/', vi: 'Con người / Mọi người', emoji: '🧑‍🤝‍🧑', ex: 'Many people are in the park.' },
  person: { ipa: '/ˈpɜːr.sən/', vi: 'Người', emoji: '🧑', ex: 'She is a kind person.' },
  man: { ipa: '/mæn/', vi: 'Người đàn ông', emoji: '👨', ex: 'The man is reading a book.' },
  men: { ipa: '/men/', vi: 'Những người đàn ông', emoji: '👨', ex: 'Two men are talking.' },
  woman: { ipa: '/ˈwʊm.ən/', vi: 'Người phụ nữ', emoji: '👩', ex: 'The woman is smiling.' },
  women: { ipa: '/ˈwɪm.ɪn/', vi: 'Những người phụ nữ', emoji: '👩', ex: 'The women are singing.' },
  boy: { ipa: '/bɔɪ/', vi: 'Bé trai / Cậu bé', emoji: '👦', ex: 'The boy is playing football.' },
  girl: { ipa: '/ɡɜːrl/', vi: 'Bé gái / Cô bé', emoji: '👧', ex: 'The girl has a red bag.' },
  child: { ipa: '/tʃaɪld/', vi: 'Đứa trẻ', emoji: '🧒', ex: 'Every child loves games.' },
  children: { ipa: '/ˈtʃɪl.drən/', vi: 'Trẻ em', emoji: '🧒', ex: 'The children are playing outside.' },
  kid: { ipa: '/kɪd/', vi: 'Bạn nhỏ', emoji: '🧒', ex: 'The kid is very happy.' },
  baby: { ipa: '/ˈbeɪ.bi/', vi: 'Em bé', emoji: '👶', ex: 'The baby is sleeping.' },
  friend: { ipa: '/frend/', vi: 'Bạn bè', emoji: '🤝', ex: 'She is my best friend.' },
  mother: { ipa: '/ˈmʌð.ər/', vi: 'Mẹ', emoji: '👩', ex: 'My mother is very kind.' },
  mom: { ipa: '/mɒm/', vi: 'Mẹ', emoji: '👩', ex: 'I love my mom.' },
  mum: { ipa: '/mʌm/', vi: 'Mẹ', emoji: '👩', ex: 'My mum cooks well.' },
  father: { ipa: '/ˈfɑː.ðər/', vi: 'Bố', emoji: '👨', ex: 'My father is strong.' },
  dad: { ipa: '/dæd/', vi: 'Bố', emoji: '👨', ex: 'My dad drives a car.' },
  parent: { ipa: '/ˈper.ənt/', vi: 'Phụ huynh', emoji: '👪', ex: 'Ask your parent for help.' },
  parents: { ipa: '/ˈper.ənts/', vi: 'Bố mẹ', emoji: '👪', ex: 'I love my parents.' },
  family: { ipa: '/ˈfæm.əl.i/', vi: 'Gia đình', emoji: '👨‍👩‍👧‍👦', ex: 'I have a happy family.' },
  sister: { ipa: '/ˈsɪs.tər/', vi: 'Chị / Em gái', emoji: '👧', ex: 'My sister is smart.' },
  brother: { ipa: '/ˈbrʌð.ər/', vi: 'Anh / Em trai', emoji: '👦', ex: 'My brother plays soccer.' },
  grandma: { ipa: '/ˈɡræn.mɑː/', vi: 'Bà', emoji: '👵', ex: 'Grandma tells stories.' },
  grandmother: { ipa: '/ˈɡræn.mʌð.ər/', vi: 'Bà', emoji: '👵', ex: 'My grandmother bakes cakes.' },
  grandpa: { ipa: '/ˈɡræn.pɑː/', vi: 'Ông', emoji: '👴', ex: 'Grandpa walks in the garden.' },
  grandfather: { ipa: '/ˈɡræn.fɑː.ðər/', vi: 'Ông', emoji: '👴', ex: 'My grandfather is wise.' },
  uncle: { ipa: '/ˈʌŋ.kəl/', vi: 'Chú / Bác / Cậu', emoji: '👨‍🦱', ex: 'My uncle is funny.' },
  aunt: { ipa: '/ænt/', vi: 'Cô / Dì / Bác gái', emoji: '👩‍🦰', ex: 'My aunt lives in Hanoi.' },
  cousin: { ipa: '/ˈkʌz.ən/', vi: 'Anh chị em họ', emoji: '🧒', ex: 'My cousin plays with me.' },
  son: { ipa: '/sʌn/', vi: 'Con trai', emoji: '👦', ex: 'He is their son.' },
  daughter: { ipa: '/ˈdɔː.tər/', vi: 'Con gái', emoji: '👧', ex: 'She is a lovely daughter.' },
  husband: { ipa: '/ˈhʌz.bənd/', vi: 'Chồng', emoji: '👨', ex: 'Her husband is a doctor.' },
  wife: { ipa: '/waɪf/', vi: 'Vợ', emoji: '👩', ex: 'His wife is a teacher.' },
  neighbor: { ipa: '/ˈneɪ.bər/', vi: 'Hàng xóm', emoji: '🏡', ex: 'Our neighbor is friendly.' },
  king: { ipa: '/kɪŋ/', vi: 'Nhà vua', emoji: '🤴', ex: 'The king wears a crown.' },
  queen: { ipa: '/kwiːn/', vi: 'Nữ hoàng', emoji: '👸', ex: 'The queen is kind.' },
  prince: { ipa: '/prɪns/', vi: 'Hoàng tử', emoji: '🤴', ex: 'The prince rides a horse.' },
  princess: { ipa: '/ˈprɪn.ses/', vi: 'Công chúa', emoji: '👸', ex: 'The princess lives in a castle.' },
  teacher: { ipa: '/ˈtiː.tʃər/', vi: 'Giáo viên', emoji: '👩‍🏫', ex: 'The teacher is nice.' },
  student: { ipa: '/ˈstuː.dənt/', vi: 'Học sinh', emoji: '🧑‍🎓', ex: 'He is a good student.' },
  pupil: { ipa: '/ˈpjuː.pəl/', vi: 'Học sinh nhỏ', emoji: '🧒', ex: 'Every pupil has a book.' },
  doctor: { ipa: '/ˈdɒk.tər/', vi: 'Bác sĩ', emoji: '🩺', ex: 'The doctor helps sick people.' },
  nurse: { ipa: '/nɜːrs/', vi: 'Y tá', emoji: '👩‍⚕️', ex: 'The nurse is very gentle.' },
  dentist: { ipa: '/ˈden.tɪst/', vi: 'Nha sĩ', emoji: '🦷', ex: 'Visit the dentist twice a year.' },
  police: { ipa: '/pəˈliːs/', vi: 'Cảnh sát', emoji: '👮', ex: 'The police keep us safe.' },
  policeman: { ipa: '/pəˈliːs.mən/', vi: 'Chú cảnh sát', emoji: '👮', ex: 'The policeman helped me.' },
  firefighter: { ipa: '/ˈfaɪərˌfaɪ.tər/', vi: 'Lính cứu hỏa', emoji: '🧑‍🚒', ex: 'The firefighter is brave.' },
  farmer: { ipa: '/ˈfɑːr.mər/', vi: 'Nông dân', emoji: '🧑‍🌾', ex: 'The farmer grows rice.' },
  driver: { ipa: '/ˈdraɪ.vər/', vi: 'Tài xế', emoji: '🚗', ex: 'The bus driver waves hello.' },
  pilot: { ipa: '/ˈpaɪ.lət/', vi: 'Phi công', emoji: '👨‍✈️', ex: 'The pilot flies the plane.' },
  chef: { ipa: '/ʃef/', vi: 'Đầu bếp', emoji: '👨‍🍳', ex: 'The chef cooks delicious food.' },
  cook: { ipa: '/kʊk/', vi: 'Đầu bếp / Nấu ăn', emoji: '🍳', ex: 'My dad can cook very well.' },
  singer: { ipa: '/ˈsɪŋ.ər/', vi: 'Ca sĩ', emoji: '🎤', ex: 'She is a famous singer.' },
  dancer: { ipa: '/ˈdæn.sər/', vi: 'Vũ công', emoji: '💃', ex: 'The dancer moves gracefully.' },
  artist: { ipa: '/ˈɑːr.tɪst/', vi: 'Họa sĩ', emoji: '🎨', ex: 'The artist paints a picture.' },
  astronaut: { ipa: '/ˈæs.trə.nɔːt/', vi: 'Phi hành gia', emoji: '👨‍🚀', ex: 'The astronaut goes to space.' },
  scientist: { ipa: '/ˈsaɪ.ən.tɪst/', vi: 'Nhà khoa học', emoji: '🔬', ex: 'The scientist works in a lab.' },
  engineer: { ipa: '/ˌen.dʒɪˈnɪr/', vi: 'Kỹ sư', emoji: '👷', ex: 'She is a smart engineer.' },
  worker: { ipa: '/ˈwɜːr.kər/', vi: 'Công nhân', emoji: '👷', ex: 'The worker builds houses.' },

  // --- Vehicles & Transport ---
  vehicle: { ipa: '/ˈviː.ə.kəl/', vi: 'Phương tiện giao thông', emoji: '🚗', ex: 'A car is a road vehicle.' },
  car: { ipa: '/kɑːr/', vi: 'Xe ô tô', emoji: '🚗', ex: 'Dad drives a red car.' },
  bus: { ipa: '/bʌs/', vi: 'Xe buýt', emoji: '🚌', ex: 'I go to school by bus.' },
  van: { ipa: '/væn/', vi: 'Xe tải nhỏ', emoji: '🚐', ex: 'The white van is parked outside.' },
  taxi: { ipa: '/ˈtæk.si/', vi: 'Xe taxi', emoji: '🚕', ex: 'We took a yellow taxi.' },
  cab: { ipa: '/kæb/', vi: 'Xe taxi', emoji: '🚕', ex: 'Call a cab to the airport.' },
  truck: { ipa: '/trʌk/', vi: 'Xe tải', emoji: '🚚', ex: 'The big truck carries boxes.' },
  lorry: { ipa: '/ˈlɒr.i/', vi: 'Xe tải lớn', emoji: '🚛', ex: 'A lorry is driving on the road.' },
  bike: { ipa: '/baɪk/', vi: 'Xe đạp', emoji: '🚲', ex: 'I ride my bike to the park.' },
  bicycle: { ipa: '/ˈbaɪ.sɪ.kəl/', vi: 'Xe đạp', emoji: '🚲', ex: 'My bicycle has two wheels.' },
  motorbike: { ipa: '/ˈmoʊ.tər.baɪk/', vi: 'Xe máy', emoji: '🏍️', ex: 'Mom rides a motorbike.' },
  motorcycle: { ipa: '/ˈmoʊ.tərˌsaɪ.kəl/', vi: 'Xe mô tô', emoji: '🏍️', ex: 'The motorcycle is fast.' },
  scooter: { ipa: '/ˈskuː.tər/', vi: 'Xe trượt / Xe tay ga', emoji: '🛴', ex: 'He rides a blue scooter.' },
  train: { ipa: '/treɪn/', vi: 'Tàu hỏa', emoji: '🚆', ex: 'The train travels very fast.' },
  subway: { ipa: '/ˈsʌb.weɪ/', vi: 'Tàu điện ngầm', emoji: '🚇', ex: 'We take the subway downtown.' },
  metro: { ipa: '/ˈmet.roʊ/', vi: 'Tàu điện đô thị', emoji: '🚇', ex: 'The metro station is clean.' },
  tram: { ipa: '/træm/', vi: 'Tàu điện mặt đất', emoji: '🚊', ex: 'The city has an old tram.' },
  plane: { ipa: '/pleɪn/', vi: 'Máy bay', emoji: '✈️', ex: 'The plane flies above the clouds.' },
  airplane: { ipa: '/ˈer.pleɪn/', vi: 'Máy bay', emoji: '✈️', ex: 'Look at the airplane in the sky.' },
  helicopter: { ipa: '/ˈhel.ɪ.kɒp.tər/', vi: 'Máy bay trực thăng', emoji: '🚁', ex: 'The helicopter flies over the sea.' },
  rocket: { ipa: '/ˈrɒk.ɪt/', vi: 'Tên lửa', emoji: '🚀', ex: 'The rocket flies to the moon.' },
  spaceship: { ipa: '/ˈspeɪs.ʃɪp/', vi: 'Tàu vũ trụ', emoji: '🛸', ex: 'The spaceship is shiny.' },
  boat: { ipa: '/boʊt/', vi: 'Thuyền', emoji: '⛵', ex: 'The boat sails on the river.' },
  ship: { ipa: '/ʃɪp/', vi: 'Tàu thủy', emoji: '🚢', ex: 'The ship crosses the ocean.' },
  ferry: { ipa: '/ˈfer.i/', vi: 'Phà', emoji: '⛴️', ex: 'We crossed the river by ferry.' },
  yacht: { ipa: '/jɒt/', vi: 'Du thuyền', emoji: '🛥️', ex: 'A white yacht is on the sea.' },
  submarine: { ipa: '/ˌsʌb.məˈriːn/', vi: 'Tàu ngầm', emoji: '🌊', ex: 'A submarine goes underwater.' },
  ambulance: { ipa: '/ˈæm.bjə.ləns/', vi: 'Xe cứu thương', emoji: '🚑', ex: 'The ambulance goes to the hospital.' },
  tractor: { ipa: '/ˈtræk.tər/', vi: 'Máy kéo', emoji: '🚜', ex: 'The farmer drives a tractor.' },
  wheel: { ipa: '/wiːl/', vi: 'Bánh xe', emoji: '🛞', ex: 'A car has four wheels.' },
  helmet: { ipa: '/ˈhel.mət/', vi: 'Mũ bảo hiểm', emoji: '⛑️', ex: 'Wear your helmet on the bike.' },

  // --- Animals, Birds, Sea & Insects ---
  animal: { ipa: '/ˈæn.ɪ.məl/', vi: 'Động vật', emoji: '🐾', ex: 'The lion is a wild animal.' },
  pet: { ipa: '/pet/', vi: 'Thú cưng', emoji: '🐾', ex: 'My pet dog is cute.' },
  cat: { ipa: '/kæt/', vi: 'Con mèo', emoji: '🐱', ex: 'The cat is sleeping.' },
  kitten: { ipa: '/ˈkɪt.ən/', vi: 'Mèo con', emoji: '🐱', ex: 'The kitten plays with yarn.' },
  dog: { ipa: '/dɒɡ/', vi: 'Con chó', emoji: '🐶', ex: 'The dog is running.' },
  puppy: { ipa: '/ˈpʌp.i/', vi: 'Chó con', emoji: '🐶', ex: 'The puppy wags its tail.' },
  bird: { ipa: '/bɜːrd/', vi: 'Con chim', emoji: '🐦', ex: 'The bird can fly high.' },
  fish: { ipa: '/fɪʃ/', vi: 'Con cá', emoji: '🐟', ex: 'The fish swims in the water.' },
  bear: { ipa: '/ber/', vi: 'Con gấu', emoji: '🐻', ex: 'The bear likes honey.' },
  panda: { ipa: '/ˈpæn.də/', vi: 'Gấu trúc', emoji: '🐼', ex: 'The panda eats bamboo.' },
  koala: { ipa: '/koʊˈɑː.lə/', vi: 'Gấu túi koala', emoji: '🐨', ex: 'The koala sleeps in a tree.' },
  lion: { ipa: '/ˈlaɪ.ən/', vi: 'Sư tử', emoji: '🦁', ex: 'The lion is the king of the jungle.' },
  tiger: { ipa: '/ˈtaɪ.ɡər/', vi: 'Con hổ', emoji: '🐯', ex: 'The tiger has orange stripes.' },
  leopard: { ipa: '/ˈlep.ərd/', vi: 'Báo đốm', emoji: '🐆', ex: 'The leopard runs very fast.' },
  cheetah: { ipa: '/ˈtʃiː.tə/', vi: 'Báo săn', emoji: '🐆', ex: 'A cheetah is the fastest land animal.' },
  elephant: { ipa: '/ˈel.ɪ.fənt/', vi: 'Con voi', emoji: '🐘', ex: 'The elephant has a long trunk.' },
  monkey: { ipa: '/ˈmʌŋ.ki/', vi: 'Con khỉ', emoji: '🐒', ex: 'The monkey likes bananas.' },
  gorilla: { ipa: '/ɡəˈrɪl.ə/', vi: 'Khỉ đột', emoji: '🦍', ex: 'The gorilla is big and strong.' },
  rabbit: { ipa: '/ˈræb.ɪt/', vi: 'Con thỏ', emoji: '🐰', ex: 'The rabbit hops fast.' },
  bunny: { ipa: '/ˈbʌn.i/', vi: 'Thỏ con', emoji: '🐰', ex: 'The white bunny eats carrots.' },
  duck: { ipa: '/dʌk/', vi: 'Con vịt', emoji: '🦆', ex: 'The duck swims in the pond.' },
  chicken: { ipa: '/ˈtʃɪk.ɪn/', vi: 'Con gà / Thịt gà', emoji: '🐔', ex: 'The chicken lays eggs.' },
  hen: { ipa: '/hen/', vi: 'Gà mái', emoji: '🐔', ex: 'The red hen has five chicks.' },
  rooster: { ipa: '/ˈruː.stər/', vi: 'Gà trống', emoji: '🐓', ex: 'The rooster crows in the morning.' },
  chick: { ipa: '/tʃɪk/', vi: 'Gà con', emoji: '🐤', ex: 'The little yellow chick is cute.' },
  goose: { ipa: '/ɡuːs/', vi: 'Con ngỗng', emoji: '🪿', ex: 'The goose swims on the lake.' },
  swan: { ipa: '/swɒn/', vi: 'Thiên nga', emoji: '🦢', ex: 'A white swan is on the lake.' },
  frog: { ipa: '/frɒɡ/', vi: 'Con ếch', emoji: '🐸', ex: 'The green frog can jump.' },
  horse: { ipa: '/hɔːrs/', vi: 'Con ngựa', emoji: '🐴', ex: 'The horse runs across the field.' },
  pony: { ipa: '/ˈpoʊ.ni/', vi: 'Ngựa nhỏ', emoji: '🐴', ex: 'She rides a little pony.' },
  donkey: { ipa: '/ˈdɒŋ.ki/', vi: 'Con lừa', emoji: '🫏', ex: 'The donkey carries bags.' },
  zebra: { ipa: '/ˈzeb.rə/', vi: 'Ngựa vằn', emoji: '🦓', ex: 'The zebra has black and white stripes.' },
  giraffe: { ipa: '/dʒəˈræf/', vi: 'Hươu cao cổ', emoji: '🦒', ex: 'The giraffe has a very long neck.' },
  deer: { ipa: '/dɪr/', vi: 'Con hươu / Nai', emoji: '🦌', ex: 'A deer is in the forest.' },
  camel: { ipa: '/ˈkæm.əl/', vi: 'Lạc đà', emoji: '🐪', ex: 'A camel walks in the desert.' },
  kangaroo: { ipa: '/ˌkæŋ.ɡəˈruː/', vi: 'Chuột túi', emoji: '🦘', ex: 'The kangaroo jumps high.' },
  hippo: { ipa: '/ˈhɪp.oʊ/', vi: 'Hà mã', emoji: '🦛', ex: 'The hippo likes the river.' },
  hippopotamus: { ipa: '/ˌhɪp.əˈpɒt.ə.məs/', vi: 'Hà mã', emoji: '🦛', ex: 'A hippopotamus is very heavy.' },
  rhino: { ipa: '/ˈraɪ.noʊ/', vi: 'Tê giác', emoji: '🦏', ex: 'The rhino has a big horn.' },
  cow: { ipa: '/kaʊ/', vi: 'Con bò sữa', emoji: '🐮', ex: 'The cow gives us milk.' },
  bull: { ipa: '/bʊl/', vi: 'Bò đực', emoji: '🐂', ex: 'The bull is very strong.' },
  buffalo: { ipa: '/ˈbʌf.ə.loʊ/', vi: 'Con trâu', emoji: '🐃', ex: 'A water buffalo is in the field.' },
  pig: { ipa: '/pɪɡ/', vi: 'Con lợn / Heo', emoji: '🐷', ex: 'The pink pig is muddy.' },
  sheep: { ipa: '/ʃiːp/', vi: 'Con cừu', emoji: '🐑', ex: 'The sheep has soft white wool.' },
  lamb: { ipa: '/læm/', vi: 'Cừu non', emoji: '🐑', ex: 'The little lamb follows its mother.' },
  goat: { ipa: '/ɡoʊt/', vi: 'Con dê', emoji: '🐐', ex: 'The goat climbs the hill.' },
  mouse: { ipa: '/maʊs/', vi: 'Con chuột', emoji: '🐭', ex: 'The little mouse likes cheese.' },
  mice: { ipa: '/maɪs/', vi: 'Những con chuột', emoji: '🐭', ex: 'Three mice ran away.' },
  rat: { ipa: '/ræt/', vi: 'Chuột cống', emoji: '🐀', ex: 'A rat ran across the yard.' },
  hamster: { ipa: '/ˈhæm.stər/', vi: 'Chuột hamster', emoji: '🐹', ex: 'My hamster runs on a wheel.' },
  squirrel: { ipa: '/ˈskwɜːr.əl/', vi: 'Con sóc', emoji: '🐿️', ex: 'The squirrel eats nuts.' },
  fox: { ipa: '/fɒks/', vi: 'Con cáo', emoji: '🦊', ex: 'The clever fox has a bushy tail.' },
  wolf: { ipa: '/wʊlf/', vi: 'Chó sói', emoji: '🐺', ex: 'The wolf howls at night.' },
  bat: { ipa: '/bæt/', vi: 'Con dơi / Gậy bóng chày', emoji: '🦇', ex: 'A bat flies at night.' },
  owl: { ipa: '/aʊl/', vi: 'Chim cú mèo', emoji: '🦉', ex: 'The owl has big eyes.' },
  eagle: { ipa: '/ˈiː.ɡəl/', vi: 'Đại bàng', emoji: '🦅', ex: 'The eagle soars in the sky.' },
  parrot: { ipa: '/ˈpær.ət/', vi: 'Con vẹt', emoji: '🦜', ex: 'The colorful parrot can talk.' },
  peacock: { ipa: '/ˈpiː.kɒk/', vi: 'Chim công', emoji: '🦚', ex: 'The peacock has beautiful feathers.' },
  penguin: { ipa: '/ˈpeŋ.ɡwɪn/', vi: 'Chim cánh cụt', emoji: '🐧', ex: 'The penguin lives on the ice.' },
  turtle: { ipa: '/ˈtɜːr.təl/', vi: 'Con rùa', emoji: '🐢', ex: 'The turtle walks slowly.' },
  tortoise: { ipa: '/ˈtɔːr.təs/', vi: 'Rùa cạn', emoji: '🐢', ex: 'The tortoise has a hard shell.' },
  snake: { ipa: '/sneɪk/', vi: 'Con rắn', emoji: '🐍', ex: 'The snake is long.' },
  lizard: { ipa: '/ˈlɪz.ərd/', vi: 'Thằn lằn', emoji: '🦎', ex: 'A small lizard is on the wall.' },
  crocodile: { ipa: '/ˈkrɒk.ə.daɪl/', vi: 'Cá sấu', emoji: '🐊', ex: 'The crocodile has sharp teeth.' },
  alligator: { ipa: '/ˈæl.ɪ.ɡeɪ.tər/', vi: 'Cá sấu Mỹ', emoji: '🐊', ex: 'An alligator swims in the swamp.' },
  dinosaur: { ipa: '/ˈdaɪ.nə.sɔːr/', vi: 'Khủng long', emoji: '🦖', ex: 'Dinosaurs lived long ago.' },
  whale: { ipa: '/weɪl/', vi: 'Cá voi', emoji: '🐳', ex: 'The blue whale is huge.' },
  dolphin: { ipa: '/ˈdɒl.fɪn/', vi: 'Cá heo', emoji: '🐬', ex: 'The smart dolphin jumps high.' },
  shark: { ipa: '/ʃɑːrk/', vi: 'Cá mập', emoji: '🦈', ex: 'A shark swims in the ocean.' },
  octopus: { ipa: '/ˈɒk.tə.pəs/', vi: 'Bạch tuộc', emoji: '🐙', ex: 'An octopus has eight arms.' },
  crab: { ipa: '/kræb/', vi: 'Con cua', emoji: '🦀', ex: 'A red crab walks on the sand.' },
  shrimp: { ipa: '/ʃrɪmp/', vi: 'Con tôm', emoji: '🦐', ex: 'I like eating shrimp.' },
  jellyfish: { ipa: '/ˈdʒel.i.fɪʃ/', vi: 'Con sứa', emoji: '🪼', ex: 'A jellyfish floats in the sea.' },
  starfish: { ipa: '/ˈstɑːr.fɪʃ/', vi: 'Sao biển', emoji: '⭐', ex: 'We saw a starfish on the beach.' },
  seal: { ipa: '/siːl/', vi: 'Hải cẩu', emoji: '🦭', ex: 'The seal claps its flippers.' },
  butterfly: { ipa: '/ˈbʌt.ər.flaɪ/', vi: 'Con bướm', emoji: '🦋', ex: 'The butterfly is very beautiful.' },
  bee: { ipa: '/biː/', vi: 'Con ong', emoji: '🐝', ex: 'The busy bee makes honey.' },
  ant: { ipa: '/ænt/', vi: 'Con kiến', emoji: '🐜', ex: 'The small ant works hard.' },
  spider: { ipa: '/ˈspaɪ.dər/', vi: 'Con nhện', emoji: '🕷️', ex: 'A spider spins a web.' },
  ladybug: { ipa: '/ˈleɪ.di.bʌɡ/', vi: 'Bọ rùa', emoji: '🐞', ex: 'A red ladybug is on the leaf.' },
  dragonfly: { ipa: '/ˈdræɡ.ən.flaɪ/', vi: 'Chuồn chuồn', emoji: '🪰', ex: 'A dragonfly flies over the pond.' },
  snail: { ipa: '/sneɪl/', vi: 'Ốc sên', emoji: '🐌', ex: 'The snail carries its shell.' },
  worm: { ipa: '/wɜːrm/', vi: 'Con sâu / Giun', emoji: '🪱', ex: 'The bird caught a worm.' },

  // --- Fruits, Vegetables, Food & Drinks ---
  fruit: { ipa: '/fruːt/', vi: 'Trái cây', emoji: '🍎', ex: 'Fresh fruit is good for you.' },
  vegetable: { ipa: '/ˈvedʒ.tə.bəl/', vi: 'Rau củ', emoji: '🥦', ex: 'Eat green vegetables every day.' },
  apple: { ipa: '/ˈæp.əl/', vi: 'Quả táo', emoji: '🍎', ex: 'I eat an apple every day.' },
  banana: { ipa: '/bəˈnæn.ə/', vi: 'Quả chuối', emoji: '🍌', ex: 'The banana is yellow and sweet.' },
  orange: { ipa: '/ˈɒr.ɪndʒ/', vi: 'Quả cam / Màu cam', emoji: '🍊', ex: 'I like fresh orange juice.' },
  grape: { ipa: '/ɡreɪp/', vi: 'Quả nho', emoji: '🍇', ex: 'Grapes are sweet and juicy.' },
  watermelon: { ipa: '/ˈwɔː.tərˌmel.ən/', vi: 'Dưa hấu', emoji: '🍉', ex: 'Watermelon is cool in summer.' },
  melon: { ipa: '/ˈmel.ən/', vi: 'Quả dưa', emoji: '🍈', ex: 'This melon is very sweet.' },
  strawberry: { ipa: '/ˈstrɔː.bər.i/', vi: 'Dâu tây', emoji: '🍓', ex: 'I love strawberry cake.' },
  blueberry: { ipa: '/ˈbluːˌber.i/', vi: 'Việt quất', emoji: '🫐', ex: 'Blueberries are small and sweet.' },
  pineapple: { ipa: '/ˈpaɪnˌæp.əl/', vi: 'Quả dứa', emoji: '🍍', ex: 'Pineapple is yellow inside.' },
  cherry: { ipa: '/ˈtʃer.i/', vi: 'Quả anh đào', emoji: '🍒', ex: 'There is a cherry on the cake.' },
  lemon: { ipa: '/ˈlem.ən/', vi: 'Chanh vàng', emoji: '🍋', ex: 'A lemon tastes sour.' },
  lime: { ipa: '/laɪm/', vi: 'Chanh xanh', emoji: '🍋‍🟩', ex: 'Put some lime in the tea.' },
  peach: { ipa: '/piːtʃ/', vi: 'Quả đào', emoji: '🍑', ex: 'The peach is soft and sweet.' },
  pear: { ipa: '/per/', vi: 'Quả lê', emoji: '🍐', ex: 'She ate a green pear.' },
  mango: { ipa: '/ˈmæŋ.ɡoʊ/', vi: 'Quả xoài', emoji: '🥭', ex: 'Ripe mango is delicious.' },
  papaya: { ipa: '/pəˈpaɪ.ə/', vi: 'Đu đủ', emoji: '🍈', ex: 'My grandma likes papaya.' },
  coconut: { ipa: '/ˈkoʊ.kə.nʌt/', vi: 'Quả dừa', emoji: '🥥', ex: 'Coconut water is refreshing.' },
  kiwi: { ipa: '/ˈkiː.wiː/', vi: 'Quả kiwi', emoji: '🥝', ex: 'A kiwi is green inside.' },
  plum: { ipa: '/plʌm/', vi: 'Quả mận', emoji: '🍑', ex: 'The purple plum is juicy.' },
  avocado: { ipa: '/ˌæv.əˈkɑː.doʊ/', vi: 'Quả bơ', emoji: '🥑', ex: 'Avocado toast is healthy.' },
  tomato: { ipa: '/təˈmeɪ.toʊ/', vi: 'Cà chua', emoji: '🍅', ex: 'The tomato is bright red.' },
  potato: { ipa: '/pəˈteɪ.toʊ/', vi: 'Khoai tây', emoji: '🥔', ex: 'We made mashed potatoes.' },
  carrot: { ipa: '/ˈkær.ət/', vi: 'Cà rốt', emoji: '🥕', ex: 'Rabbits love crunchy carrots.' },
  corn: { ipa: '/kɔːrn/', vi: 'Bắp ngô', emoji: '🌽', ex: 'Sweet corn is yellow.' },
  cucumber: { ipa: '/ˈkjuː.kʌm.bər/', vi: 'Dưa chuột', emoji: '🥒', ex: 'Cucumber salad is fresh.' },
  onion: { ipa: '/ˈʌn.jən/', vi: 'Củ hành', emoji: '🧅', ex: 'Chop the onion carefully.' },
  garlic: { ipa: '/ˈɡɑːr.lɪk/', vi: 'Củ tỏi', emoji: '🧄', ex: 'Garlic smells strong.' },
  mushroom: { ipa: '/ˈmʌʃ.ruːm/', vi: 'Cây nấm', emoji: '🍄', ex: 'Put mushrooms in the soup.' },
  broccoli: { ipa: '/ˈbrɒk.əl.i/', vi: 'Bông cải xanh', emoji: '🥦', ex: 'Broccoli looks like a little tree.' },
  pea: { ipa: '/piː/', vi: 'Hạt đậu', emoji: '🫛', ex: 'Green peas are round.' },
  bean: { ipa: '/biːn/', vi: 'Hạt đỗ / Đậu', emoji: '🫘', ex: 'She planted magic beans.' },
  pumpkin: { ipa: '/ˈpʌmp.kɪn/', vi: 'Bí ngô', emoji: '🎃', ex: 'The orange pumpkin is big.' },
  food: { ipa: '/fuːd/', vi: 'Đồ ăn / Thực phẩm', emoji: '🍱', ex: 'Healthy food makes us strong.' },
  meal: { ipa: '/miːl/', vi: 'Bữa ăn', emoji: '🍽️', ex: 'Enjoy your meal!' },
  breakfast: { ipa: '/ˈbrek.fəst/', vi: 'Bữa sáng', emoji: '🥞', ex: 'I eat bread for breakfast.' },
  lunch: { ipa: '/lʌntʃ/', vi: 'Bữa trưa', emoji: '🍱', ex: 'We have lunch at noon.' },
  dinner: { ipa: '/ˈdɪn.ər/', vi: 'Bữa tối', emoji: '🍲', ex: 'Family dinner is warm.' },
  rice: { ipa: '/raɪs/', vi: 'Cơm / Gạo', emoji: '🍚', ex: 'I eat rice every day.' },
  bread: { ipa: '/bred/', vi: 'Bánh mì', emoji: '🍞', ex: 'Fresh bread smells wonderful.' },
  noodle: { ipa: '/ˈnuː.dəl/', vi: 'Mì sợi', emoji: '🍜', ex: 'I like hot noodle soup.' },
  noodles: { ipa: '/ˈnuː.dəlz/', vi: 'Mì', emoji: '🍜', ex: 'She eats noodles for breakfast.' },
  pasta: { ipa: '/ˈpɑː.stə/', vi: 'Mì Ý', emoji: '🍝', ex: 'We had pasta for dinner.' },
  egg: { ipa: '/eɡ/', vi: 'Quả trứng', emoji: '🥚', ex: 'I eat a boiled egg.' },
  meat: { ipa: '/miːt/', vi: 'Thịt', emoji: '🥩', ex: 'Cook the meat well.' },
  beef: { ipa: '/biːf/', vi: 'Thịt bò', emoji: '🥩', ex: 'Beef noodle soup is tasty.' },
  pork: { ipa: '/pɔːrk/', vi: 'Thịt lợn', emoji: '🍖', ex: 'Mom cooked roast pork.' },
  sausage: { ipa: '/ˈsɒs.ɪdʒ/', vi: 'Xúc xích', emoji: '🌭', ex: 'He ate a grilled sausage.' },
  burger: { ipa: '/ˈbɜːr.ɡər/', vi: 'Bánh mì kẹp', emoji: '🍔', ex: 'This burger is delicious.' },
  hamburger: { ipa: '/ˈhæmˌbɜːr.ɡər/', vi: 'Bánh hamburger', emoji: '🍔', ex: 'I ordered a hamburger.' },
  sandwich: { ipa: '/ˈsæn.wɪtʃ/', vi: 'Bánh mì kẹp lát', emoji: '🥪', ex: 'I packed a cheese sandwich.' },
  pizza: { ipa: '/ˈpiːt.sə/', vi: 'Bánh pizza', emoji: '🍕', ex: 'Let us share a pizza.' },
  soup: { ipa: '/suːp/', vi: 'Canh / Súp', emoji: '🍲', ex: 'Hot soup keeps you warm.' },
  salad: { ipa: '/ˈsæl.əd/', vi: 'Rau trộn', emoji: '🥗', ex: 'Fruit salad is colorful.' },
  cheese: { ipa: '/tʃiːz/', vi: 'Phô mai', emoji: '🧀', ex: 'Put cheese on the bread.' },
  butter: { ipa: '/ˈbʌt.ər/', vi: 'Bơ', emoji: '🧈', ex: 'Spread butter on the toast.' },
  honey: { ipa: '/ˈhʌn.i/', vi: 'Mật ong', emoji: '🍯', ex: 'Honey is golden and sweet.' },
  sugar: { ipa: '/ˈʃʊɡ.ər/', vi: 'Đường', emoji: '🍬', ex: 'Too much sugar is not good.' },
  salt: { ipa: '/sɔːlt/', vi: 'Muối', emoji: '🧂', ex: 'Add a pinch of salt.' },
  cake: { ipa: '/keɪk/', vi: 'Bánh kem / Bánh ngọt', emoji: '🎂', ex: 'Birthday cake is delicious.' },
  pie: { ipa: '/paɪ/', vi: 'Bánh nướng nhân', emoji: '🥧', ex: 'Grandma baked an apple pie.' },
  cookie: { ipa: '/ˈkʊk.i/', vi: 'Bánh quy', emoji: '🍪', ex: 'Have a chocolate cookie.' },
  biscuit: { ipa: '/ˈbɪs.kɪt/', vi: 'Bánh quy giòn', emoji: '🍪', ex: 'I eat biscuits with milk.' },
  candy: { ipa: '/ˈkæn.di/', vi: 'Kẹo', emoji: '🍬', ex: 'She gave me a sweet candy.' },
  chocolate: { ipa: '/ˈtʃɒk.lət/', vi: 'Sô-cô-la', emoji: '🍫', ex: 'Dark chocolate tastes rich.' },
  donut: { ipa: '/ˈdoʊ.nʌt/', vi: 'Bánh vòng donut', emoji: '🍩', ex: 'A pink donut is on the plate.' },
  popcorn: { ipa: '/ˈpɒp.kɔːrn/', vi: 'Bỏng ngô', emoji: '🍿', ex: 'We eat popcorn at the cinema.' },
  milk: { ipa: '/mɪlk/', vi: 'Sữa', emoji: '🥛', ex: 'I drink warm milk every morning.' },
  water: { ipa: '/ˈwɔː.tər/', vi: 'Nước', emoji: '💧', ex: 'Drink plenty of clean water.' },
  juice: { ipa: '/dʒuːs/', vi: 'Nước ép trái cây', emoji: '🧃', ex: 'Apple juice is sweet.' },
  tea: { ipa: '/tiː/', vi: 'Trà', emoji: '🍵', ex: 'Grandpa drinks hot green tea.' },
  coffee: { ipa: '/ˈkɒf.i/', vi: 'Cà phê', emoji: '☕', ex: 'Dad drinks coffee in the morning.' },
  yogurt: { ipa: '/ˈjoʊ.ɡərt/', vi: 'Sữa chua', emoji: '🥛', ex: 'Strawberry yogurt is yummy.' },

  // --- Body & Clothes ---
  body: { ipa: '/ˈbɒd.i/', vi: 'Cơ thể', emoji: '🧍', ex: 'Exercise keeps your body strong.' },
  head: { ipa: '/hed/', vi: 'Cái đầu', emoji: '🗣️', ex: 'Touch your head.' },
  hair: { ipa: '/her/', vi: 'Mái tóc', emoji: '💇', ex: 'She has long black hair.' },
  face: { ipa: '/feɪs/', vi: 'Khuôn mặt', emoji: '😊', ex: 'Wash your face every morning.' },
  eye: { ipa: '/aɪ/', vi: 'Con mắt', emoji: '👁️', ex: 'I have two brown eyes.' },
  eyes: { ipa: '/aɪz/', vi: 'Đôi mắt', emoji: '👀', ex: 'Close your eyes and count.' },
  ear: { ipa: '/ɪr/', vi: 'Cái tai', emoji: '👂', ex: 'I listen with my ears.' },
  nose: { ipa: '/noʊz/', vi: 'Cái mũi', emoji: '👃', ex: 'The clown has a red nose.' },
  mouth: { ipa: '/maʊθ/', vi: 'Cái miệng', emoji: '👄', ex: 'Open your mouth wide.' },
  tooth: { ipa: '/tuːθ/', vi: 'Cái răng', emoji: '🦷', ex: 'My little brother lost a tooth.' },
  teeth: { ipa: '/tiːθ/', vi: 'Hàm răng', emoji: '🦷', ex: 'Brush your teeth every night.' },
  tongue: { ipa: '/tʌŋ/', vi: 'Cái lưỡi', emoji: '👅', ex: 'Ice cream feels cold on my tongue.' },
  neck: { ipa: '/nek/', vi: 'Cái cổ', emoji: '🦒', ex: 'A giraffe has a long neck.' },
  shoulder: { ipa: '/ˈʃoʊl.dər/', vi: 'Vai', emoji: '🧍', ex: 'Put your hand on my shoulder.' },
  arm: { ipa: '/ɑːrm/', vi: 'Cánh tay', emoji: '💪', ex: 'Raise your right arm.' },
  hand: { ipa: '/hænd/', vi: 'Bàn tay', emoji: '✋', ex: 'Wash your hands before meals.' },
  finger: { ipa: '/ˈfɪŋ.ɡər/', vi: 'Ngón tay', emoji: '☝️', ex: 'Count on your fingers.' },
  leg: { ipa: '/leɡ/', vi: 'Cái chân', emoji: '🦵', ex: 'I run fast with my legs.' },
  knee: { ipa: '/niː/', vi: 'Đầu gối', emoji: '🦵', ex: 'Bend your knees.' },
  foot: { ipa: '/fʊt/', vi: 'Bàn chân', emoji: '🦶', ex: 'Kick the ball with your foot.' },
  feet: { ipa: '/fiːt/', vi: 'Đôi bàn chân', emoji: '🦶', ex: 'I walk with my two feet.' },
  toe: { ipa: '/toʊ/', vi: 'Ngón chân', emoji: '🦶', ex: 'Wiggle your toes.' },
  heart: { ipa: '/hɑːrt/', vi: 'Trái tim', emoji: '❤️', ex: 'My heart beats fast.' },
  brain: { ipa: '/breɪn/', vi: 'Bộ não', emoji: '🧠', ex: 'Reading trains your brain.' },
  clothes: { ipa: '/kloʊðz/', vi: 'Quần áo', emoji: '👕', ex: 'Put on clean clothes.' },
  shirt: { ipa: '/ʃɜːrt/', vi: 'Áo sơ mi', emoji: '👔', ex: 'He wears a white shirt.' },
  't-shirt': { ipa: '/ˈtiː.ʃɜːrt/', vi: 'Áo phông', emoji: '👕', ex: 'I like my blue T-shirt.' },
  coat: { ipa: '/koʊt/', vi: 'Áo khoác dài', emoji: '🧥', ex: 'Wear a warm coat in winter.' },
  jacket: { ipa: '/ˈdʒæk.ɪt/', vi: 'Áo khoác', emoji: '🧥', ex: 'Zip up your jacket.' },
  sweater: { ipa: '/ˈswet.ər/', vi: 'Áo len', emoji: '🧶', ex: 'This red sweater is cozy.' },
  dress: { ipa: '/dres/', vi: 'Váy liền', emoji: '👗', ex: 'She wears a pretty pink dress.' },
  skirt: { ipa: '/skɜːrt/', vi: 'Chân váy', emoji: '👗', ex: 'Her school skirt is navy blue.' },
  pants: { ipa: '/pænts/', vi: 'Quần dài', emoji: '👖', ex: 'These pants are comfortable.' },
  trousers: { ipa: '/ˈtraʊ.zərz/', vi: 'Quần âu / Quần dài', emoji: '👖', ex: 'He wears black trousers.' },
  jeans: { ipa: '/dʒiːnz/', vi: 'Quần bò', emoji: '👖', ex: 'Blue jeans are popular.' },
  shorts: { ipa: '/ʃɔːrts/', vi: 'Quần đùi', emoji: '🩳', ex: 'We wear shorts in summer.' },
  sock: { ipa: '/sɒk/', vi: 'Chiếc tất', emoji: '🧦', ex: 'Where is my other sock?' },
  socks: { ipa: '/sɒks/', vi: 'Đôi tất', emoji: '🧦', ex: 'Put on warm socks.' },
  shoe: { ipa: '/ʃuː/', vi: 'Chiếc giày', emoji: '👟', ex: 'Tie your shoe.' },
  shoes: { ipa: '/ʃuːz/', vi: 'Đôi giày', emoji: '👟', ex: 'My new running shoes are fast.' },
  boot: { ipa: '/buːt/', vi: 'Giày ủng / Bốt', emoji: '🥾', ex: 'Wear rain boots in the mud.' },
  boots: { ipa: '/buːts/', vi: 'Đôi ủng', emoji: '🥾', ex: 'His winter boots are brown.' },
  hat: { ipa: '/hæt/', vi: 'Cái mũ', emoji: '👒', ex: 'Wear a sun hat outside.' },
  cap: { ipa: '/kæp/', vi: 'Mũ lưỡi trai', emoji: '🧢', ex: 'He wears a red baseball cap.' },
  scarf: { ipa: '/skɑːrf/', vi: 'Khăn quàng cổ', emoji: '🧣', ex: 'A wool scarf keeps me warm.' },
  glove: { ipa: '/ɡlʌv/', vi: 'Găng tay', emoji: '🧤', ex: 'Put on your gloves.' },
  gloves: { ipa: '/ɡlʌvz/', vi: 'Đôi găng tay', emoji: '🧤', ex: 'Warm gloves protect your hands.' },
  glasses: { ipa: '/ˈɡlæs.ɪz/', vi: 'Mắt kính', emoji: '👓', ex: 'Grandpa wears reading glasses.' },
  watch: { ipa: '/wɒtʃ/', vi: 'Đồng hồ đeo tay / Xem', emoji: '⌚', ex: 'My watch shows the time.' },
  umbrella: { ipa: '/ʌmˈbrel.ə/', vi: 'Cái ô / Dù', emoji: '☂️', ex: 'Take an umbrella in the rain.' },

  // --- House, Rooms & Objects ---
  house: { ipa: '/haʊs/', vi: 'Ngôi nhà', emoji: '🏠', ex: 'Our house has a small garden.' },
  home: { ipa: '/hoʊm/', vi: 'Tổ ấm / Nhà', emoji: '🏡', ex: 'Welcome home!' },
  room: { ipa: '/ruːm/', vi: 'Căn phòng', emoji: '🚪', ex: 'Clean your room every day.' },
  bedroom: { ipa: '/ˈbed.ruːm/', vi: 'Phòng ngủ', emoji: '🛏️', ex: 'My bedroom has a blue lamp.' },
  bathroom: { ipa: '/ˈbæθ.ruːm/', vi: 'Phòng tắm', emoji: '🛁', ex: 'Wash your hands in the bathroom.' },
  kitchen: { ipa: '/ˈkɪtʃ.ɪn/', vi: 'Nhà bếp', emoji: '🍳', ex: 'Mom is cooking in the kitchen.' },
  garden: { ipa: '/ˈɡɑːr.dən/', vi: 'Khu vườn', emoji: '🌻', ex: 'Flowers bloom in the garden.' },
  yard: { ipa: '/jɑːrd/', vi: 'Cái sân', emoji: '🏡', ex: 'We play ball in the yard.' },
  door: { ipa: '/dɔːr/', vi: 'Cánh cửa', emoji: '🚪', ex: 'Please close the door.' },
  window: { ipa: '/ˈwɪn.doʊ/', vi: 'Cửa sổ', emoji: '🪟', ex: 'Open the window for fresh air.' },
  wall: { ipa: '/wɔːl/', vi: 'Bức tường', emoji: '🧱', ex: 'Hang the picture on the wall.' },
  floor: { ipa: '/flɔːr/', vi: 'Sàn nhà', emoji: '🧹', ex: 'Sweep the floor cleanly.' },
  roof: { ipa: '/ruːf/', vi: 'Mái nhà', emoji: '🏠', ex: 'A bird sits on the red roof.' },
  table: { ipa: '/ˈteɪ.bəl/', vi: 'Cái bàn', emoji: '🪑', ex: 'Put the books on the table.' },
  chair: { ipa: '/tʃer/', vi: 'Cái ghế', emoji: '🪑', ex: 'Sit nicely on your chair.' },
  sofa: { ipa: '/ˈsoʊ.fə/', vi: 'Ghế sô-pha', emoji: '🛋️', ex: 'The cat sleeps on the sofa.' },
  bed: { ipa: '/bed/', vi: 'Cái giường', emoji: '🛏️', ex: 'I go to bed at nine.' },
  pillow: { ipa: '/ˈpɪl.oʊ/', vi: 'Cái gối', emoji: '🛌', ex: 'This pillow is very soft.' },
  blanket: { ipa: '/ˈblæŋ.kɪt/', vi: 'Chăn mền', emoji: '🛌', ex: 'Pull up the warm blanket.' },
  lamp: { ipa: '/læmp/', vi: 'Đèn bàn', emoji: '💡', ex: 'Turn on the reading lamp.' },
  mirror: { ipa: '/ˈmɪr.ər/', vi: 'Cái gương', emoji: '🪞', ex: 'Smile in the mirror.' },
  clock: { ipa: '/klɒk/', vi: 'Đồng hồ treo tường', emoji: '🕐', ex: 'The clock is on the wall.' },
  key: { ipa: '/kiː/', vi: 'Chìa khóa', emoji: '🔑', ex: 'Keep the house key safe.' },
  lock: { ipa: '/lɒk/', vi: 'Ổ khóa', emoji: '🔒', ex: 'Check the door lock.' },
  box: { ipa: '/bɒks/', vi: 'Cái hộp', emoji: '📦', ex: 'Put your toys in the box.' },
  cup: { ipa: '/kʌp/', vi: 'Cái cốc / Tách', emoji: '☕', ex: 'A cup of warm milk.' },
  glass: { ipa: '/ɡlæs/', vi: 'Ly thủy tinh', emoji: '🥛', ex: 'Drink a glass of water.' },
  bottle: { ipa: '/ˈbɒt.əl/', vi: 'Chai / Bình nước', emoji: '🍼', ex: 'Bring your water bottle.' },
  plate: { ipa: '/pleɪt/', vi: 'Cái đĩa', emoji: '🍽️', ex: 'Put the fruit on the plate.' },
  bowl: { ipa: '/boʊl/', vi: 'Cái bát / Tô', emoji: '🥣', ex: 'A hot bowl of soup.' },
  spoon: { ipa: '/spuːn/', vi: 'Cái thìa', emoji: '🥄', ex: 'Eat soup with a spoon.' },
  fork: { ipa: '/fɔːrk/', vi: 'Cái nĩa', emoji: '🍴', ex: 'Use a fork for pasta.' },
  knife: { ipa: '/naɪf/', vi: 'Con dao', emoji: '🔪', ex: 'Be careful with the knife.' },
  pot: { ipa: '/pɒt/', vi: 'Cái nồi / Chậu cây', emoji: '🍲', ex: 'Soup is boiling in the pot.' },
  pan: { ipa: '/pæn/', vi: 'Cái chảo', emoji: '🍳', ex: 'Fry an egg in the pan.' },
  broom: { ipa: '/bruːm/', vi: 'Cái chổi', emoji: '🧹', ex: 'Sweep with a broom.' },
  soap: { ipa: '/soʊp/', vi: 'Xà phòng', emoji: '🧼', ex: 'Wash hands with soap.' },
  towel: { ipa: '/ˈtaʊ.əl/', vi: 'Khăn tắm', emoji: '🧖', ex: 'Dry your hands with a towel.' },
  toothbrush: { ipa: '/ˈtuːθ.brʌʃ/', vi: 'Bàn chải đánh răng', emoji: '🪥', ex: 'My toothbrush is green.' },
  phone: { ipa: '/foʊn/', vi: 'Điện thoại', emoji: '📱', ex: 'Answer the phone politely.' },
  computer: { ipa: '/kəmˈpjuː.tər/', vi: 'Máy tính', emoji: '💻', ex: 'I learn English on the computer.' },
  camera: { ipa: '/ˈkæm.rə/', vi: 'Máy ảnh', emoji: '📷', ex: 'Take a photo with the camera.' },
  television: { ipa: '/ˈtel.ɪ.vɪʒ.ən/', vi: 'Ti vi', emoji: '📺', ex: 'We watch cartoons on television.' },
  radio: { ipa: '/ˈreɪ.di.oʊ/', vi: 'Đài phát thanh', emoji: '📻', ex: 'Grandpa listens to the radio.' },

  // --- School, Learning & Toys ---
  school: { ipa: '/skuːl/', vi: 'Trường học', emoji: '🏫', ex: 'I love going to school.' },
  class: { ipa: '/klæs/', vi: 'Lớp học', emoji: '🏫', ex: 'Our English class is fun.' },
  classroom: { ipa: '/ˈklæs.ruːm/', vi: 'Phòng học', emoji: '🏫', ex: 'Our classroom is bright and clean.' },
  lesson: { ipa: '/ˈles.ən/', vi: 'Bài học', emoji: '📖', ex: 'Today we start a new lesson.' },
  library: { ipa: '/ˈlaɪ.brer.i/', vi: 'Thư viện', emoji: '📚', ex: 'Read quietly in the library.' },
  book: { ipa: '/bʊk/', vi: 'Quyển sách', emoji: '📖', ex: 'I read an English book.' },
  notebook: { ipa: '/ˈnoʊt.bʊk/', vi: 'Quyển vở', emoji: '📓', ex: 'Write words in your notebook.' },
  paper: { ipa: '/ˈpeɪ.pər/', vi: 'Tờ giấy', emoji: '📄', ex: 'Fold a piece of paper.' },
  page: { ipa: '/peɪdʒ/', vi: 'Trang sách', emoji: '📄', ex: 'Open your book to page ten.' },
  pen: { ipa: '/pen/', vi: 'Cây bút mực', emoji: '🖊️', ex: 'I write neatly with a pen.' },
  pencil: { ipa: '/ˈpen.səl/', vi: 'Bút chì', emoji: '✏️', ex: 'Sharpen your pencil.' },
  crayon: { ipa: '/ˈkreɪ.ɒn/', vi: 'Bút sáp màu', emoji: '🖍️', ex: 'Color the star with a yellow crayon.' },
  ruler: { ipa: '/ˈruː.lər/', vi: 'Thước kẻ', emoji: '📏', ex: 'Draw a straight line with a ruler.' },
  eraser: { ipa: '/ɪˈreɪ.zər/', vi: 'Cục tẩy', emoji: '🧽', ex: 'Use an eraser to fix mistakes.' },
  rubber: { ipa: '/ˈrʌb.ər/', vi: 'Cục tẩy', emoji: '🧽', ex: 'Can I borrow your rubber?' },
  scissors: { ipa: '/ˈsɪz.ərz/', vi: 'Cái kéo', emoji: '✂️', ex: 'Cut the paper with scissors.' },
  glue: { ipa: '/ɡluː/', vi: 'Keo dán', emoji: '🧴', ex: 'Stick the picture with glue.' },
  bag: { ipa: '/bæɡ/', vi: 'Cặp sách / Túi', emoji: '🎒', ex: 'Pack your school bag.' },
  backpack: { ipa: '/ˈbæk.pæk/', vi: 'Ba lô', emoji: '🎒', ex: 'My backpack is blue.' },
  desk: { ipa: '/desk/', vi: 'Bàn học', emoji: '🪑', ex: 'Keep your desk tidy.' },
  board: { ipa: '/bɔːrd/', vi: 'Bảng viết', emoji: '📋', ex: 'Look at the board.' },
  blackboard: { ipa: '/ˈblæk.bɔːrd/', vi: 'Bảng đen', emoji: '📋', ex: 'The teacher writes on the blackboard.' },
  map: { ipa: '/mæp/', vi: 'Bản đồ', emoji: '🗺️', ex: 'Find Vietnam on the world map.' },
  globe: { ipa: '/ɡloʊb/', vi: 'Quả địa cầu', emoji: '🌍', ex: 'Spin the globe slowly.' },
  word: { ipa: '/wɜːrd/', vi: 'Từ vựng', emoji: '🔤', ex: 'Learn five new words today.' },
  letter: { ipa: '/ˈlet.ər/', vi: 'Chữ cái / Bức thư', emoji: '✉️', ex: 'A is the first letter.' },
  sentence: { ipa: '/ˈsen.təns/', vi: 'Câu văn', emoji: '📝', ex: 'Read the whole sentence.' },
  story: { ipa: '/ˈstɔːr.i/', vi: 'Câu chuyện', emoji: '📚', ex: 'Tell me a bedtime story.' },
  question: { ipa: '/ˈkwes.tʃən/', vi: 'Câu hỏi', emoji: '❓', ex: 'Answer the easy question.' },
  answer: { ipa: '/ˈæn.sər/', vi: 'Câu trả lời', emoji: '✅', ex: 'Your answer is correct!' },
  music: { ipa: '/ˈmjuː.zɪk/', vi: 'Âm nhạc', emoji: '🎵', ex: 'We love happy music.' },
  song: { ipa: '/sɒŋ/', vi: 'Bài hát', emoji: '🎶', ex: 'Sing an English song together.' },
  piano: { ipa: '/piˈæn.oʊ/', vi: 'Đàn dương cầm', emoji: '🎹', ex: 'She plays the piano well.' },
  guitar: { ipa: '/ɡɪˈtɑːr/', vi: 'Đàn ghi-ta', emoji: '🎸', ex: 'He plays a wooden guitar.' },
  drum: { ipa: '/drʌm/', vi: 'Cái trống', emoji: '🥁', ex: 'Beat the big drum.' },
  violin: { ipa: '/ˌvaɪəˈlɪn/', vi: 'Đàn vi-ô-lông', emoji: '🎻', ex: 'The violin sounds sweet.' },
  art: { ipa: '/ɑːrt/', vi: 'Mỹ thuật', emoji: '🎨', ex: 'Art is my favorite subject.' },
  picture: { ipa: '/ˈpɪk.tʃər/', vi: 'Bức tranh / Ảnh', emoji: '🖼️', ex: 'Draw a colorful picture.' },
  photo: { ipa: '/ˈfoʊ.toʊ/', vi: 'Bức ảnh', emoji: '📷', ex: 'Smile for the family photo.' },
  math: { ipa: '/mæθ/', vi: 'Môn Toán', emoji: '🔢', ex: 'Math helps us count.' },
  science: { ipa: '/ˈsaɪ.əns/', vi: 'Khoa học', emoji: '🔬', ex: 'Science experiments are exciting.' },
  english: { ipa: '/ˈɪŋ.ɡlɪʃ/', vi: 'Tiếng Anh', emoji: '🇬🇧', ex: 'Learning English is fun.' },
  game: { ipa: '/ɡeɪm/', vi: 'Trò chơi', emoji: '🎮', ex: 'Let us play a word game.' },
  toy: { ipa: '/tɔɪ/', vi: 'Đồ chơi', emoji: '🧸', ex: 'Share your toys with friends.' },
  doll: { ipa: '/dɒl/', vi: 'Búp bê', emoji: '🪆', ex: 'She dressed her little doll.' },
  robot: { ipa: '/ˈroʊ.bɒt/', vi: 'Người máy', emoji: '🤖', ex: 'The toy robot can walk.' },
  kite: { ipa: '/kaɪt/', vi: 'Cánh diều', emoji: '🪁', ex: 'Fly a kite on a windy day.' },
  balloon: { ipa: '/bəˈluːn/', vi: 'Bóng bay', emoji: '🎈', ex: 'The red balloon floated up.' },
  ball: { ipa: '/bɔːl/', vi: 'Quả bóng', emoji: '⚽', ex: 'Throw and catch the ball.' },
  puzzle: { ipa: '/ˈpʌz.əl/', vi: 'Trò ghép hình / Câu đố', emoji: '🧩', ex: 'We solved the jigsaw puzzle.' },
  gift: { ipa: '/ɡɪft/', vi: 'Món quà', emoji: '🎁', ex: 'Thank you for the lovely gift.' },
  present: { ipa: '/ˈprez.ənt/', vi: 'Món quà', emoji: '🎁', ex: 'Open your birthday present.' },
  party: { ipa: '/ˈpɑːr.ti/', vi: 'Bữa tiệc', emoji: '🎉', ex: 'Welcome to my birthday party!' },

  // --- Sports & Places ---
  sport: { ipa: '/spɔːrt/', vi: 'Thể thao', emoji: '🏅', ex: 'Swimming is a great sport.' },
  football: { ipa: '/ˈfʊt.bɔːl/', vi: 'Bóng đá', emoji: '⚽', ex: 'They play football after school.' },
  soccer: { ipa: '/ˈsɒk.ər/', vi: 'Bóng đá', emoji: '⚽', ex: 'Soccer is very exciting.' },
  basketball: { ipa: '/ˈbæs.kɪt.bɔːl/', vi: 'Bóng rổ', emoji: '🏀', ex: 'He shoots the basketball.' },
  volleyball: { ipa: '/ˈvɒl.i.bɔːl/', vi: 'Bóng chuyền', emoji: '🏐', ex: 'We play beach volleyball.' },
  tennis: { ipa: '/ˈten.ɪs/', vi: 'Quần vợt', emoji: '🎾', ex: 'Hit the yellow tennis ball.' },
  badminton: { ipa: '/ˈbæd.mɪn.tən/', vi: 'Cầu lông', emoji: '🏸', ex: 'I play badminton with dad.' },
  swimming: { ipa: '/ˈswɪm.ɪŋ/', vi: 'Bơi lội', emoji: '🏊', ex: 'Swimming cools us down.' },
  running: { ipa: '/ˈrʌn.ɪŋ/', vi: 'Chạy bộ', emoji: '🏃', ex: 'Running makes your legs strong.' },
  park: { ipa: '/pɑːrk/', vi: 'Công viên', emoji: '🏞️', ex: 'We walk in the green park.' },
  zoo: { ipa: '/zuː/', vi: 'Sở thú', emoji: '🦁', ex: 'We saw lions at the zoo.' },
  farm: { ipa: '/fɑːrm/', vi: 'Nông trại', emoji: '🚜', ex: 'Cows and sheep live on the farm.' },
  city: { ipa: '/ˈsɪt.i/', vi: 'Thành phố', emoji: '🏙️', ex: 'The city has tall buildings.' },
  town: { ipa: '/taʊn/', vi: 'Thị trấn', emoji: '🏘️', ex: 'Our small town is peaceful.' },
  village: { ipa: '/ˈvɪl.ɪdʒ/', vi: 'Ngôi làng', emoji: '🏡', ex: 'Grandma lives in a quiet village.' },
  country: { ipa: '/ˈkʌn.tri/', vi: 'Đất nước / Miền quê', emoji: '🌏', ex: 'Vietnam is a beautiful country.' },
  street: { ipa: '/striːt/', vi: 'Đường phố', emoji: '🛣️', ex: 'Look both ways before crossing the street.' },
  road: { ipa: '/roʊd/', vi: 'Con đường', emoji: '🛣️', ex: 'Follow this country road.' },
  bridge: { ipa: '/brɪdʒ/', vi: 'Cây cầu', emoji: '🌉', ex: 'Walk across the stone bridge.' },
  shop: { ipa: '/ʃɒp/', vi: 'Cửa hàng', emoji: '🏪', ex: 'We bought bread at the shop.' },
  store: { ipa: '/stɔːr/', vi: 'Cửa hiệu', emoji: '🏬', ex: 'The toy store is open.' },
  market: { ipa: '/ˈmɑːr.kɪt/', vi: 'Chợ', emoji: '🛒', ex: 'Mom buys fruit at the market.' },
  supermarket: { ipa: '/ˈsuː.pərˌmɑːr.kɪt/', vi: 'Siêu thị', emoji: '🛒', ex: 'Push the cart in the supermarket.' },
  hospital: { ipa: '/ˈhɒs.pɪ.təl/', vi: 'Bệnh viện', emoji: '🏥', ex: 'Doctors work at the hospital.' },
  bank: { ipa: '/bæŋk/', vi: 'Ngân hàng / Bờ sông', emoji: '🏦', ex: 'The bank is next to the post office.' },
  cinema: { ipa: '/ˈsɪn.ə.mə/', vi: 'Rạp chiếu phim', emoji: '🎬', ex: 'We watched a movie at the cinema.' },
  museum: { ipa: '/mjuˈziː.əm/', vi: 'Bảo tàng', emoji: '🏛️', ex: 'Our class visited the museum.' },
  airport: { ipa: '/ˈer.pɔːrt/', vi: 'Sân bay', emoji: '🛫', ex: 'Planes take off at the airport.' },
  station: { ipa: '/ˈsteɪ.ʃən/', vi: 'Nhà ga / Trạm', emoji: '🚉', ex: 'Meet me at the train station.' },
  hotel: { ipa: '/hoʊˈtel/', vi: 'Khách sạn', emoji: '🏨', ex: 'We stayed at a beach hotel.' },
  restaurant: { ipa: '/ˈres.trɒnt/', vi: 'Nhà hàng', emoji: '🍽️', ex: 'Dinner at the restaurant was great.' },
  bakery: { ipa: '/ˈbeɪ.kər.i/', vi: 'Tiệm bánh', emoji: '🥐', ex: 'The bakery smells like warm bread.' },
  castle: { ipa: '/ˈkæs.əl/', vi: 'Lâu đài', emoji: '🏰', ex: 'The old castle stands on a hill.' },
  playground: { ipa: '/ˈpleɪ.ɡraʊnd/', vi: 'Sân chơi', emoji: '🛝', ex: 'Kids laugh on the playground.' },

  // --- Nature, Weather, Space & Colors ---
  nature: { ipa: '/ˈneɪ.tʃər/', vi: 'Thiên nhiên', emoji: '🌿', ex: 'We should protect nature.' },
  tree: { ipa: '/triː/', vi: 'Cái cây', emoji: '🌳', ex: 'The green tree gives shade.' },
  leaf: { ipa: '/liːf/', vi: 'Chiếc lá', emoji: '🍃', ex: 'A green leaf fell down.' },
  leaves: { ipa: '/liːvz/', vi: 'Những chiếc lá', emoji: '🍂', ex: 'Autumn leaves turn yellow.' },
  flower: { ipa: '/ˈflaʊ.ər/', vi: 'Bông hoa', emoji: '🌸', ex: 'The flower smells sweet.' },
  rose: { ipa: '/roʊz/', vi: 'Hoa hồng', emoji: '🌹', ex: 'A red rose bloomed today.' },
  sunflower: { ipa: '/ˈsʌnˌflaʊ.ər/', vi: 'Hoa hướng dương', emoji: '🌻', ex: 'The tall sunflower faces the sun.' },
  plant: { ipa: '/plænt/', vi: 'Cây trồng', emoji: '🪴', ex: 'Water the little plant.' },
  grass: { ipa: '/ɡræs/', vi: 'Bãi cỏ', emoji: '🌿', ex: 'The grass is soft and green.' },
  seed: { ipa: '/siːd/', vi: 'Hạt giống', emoji: '🌱', ex: 'Plant a tiny seed in soil.' },
  forest: { ipa: '/ˈfɒr.ɪst/', vi: 'Khu rừng', emoji: '🌲', ex: 'Many birds sing in the forest.' },
  jungle: { ipa: '/ˈdʒʌŋ.ɡəl/', vi: 'Rừng nhiệt đới', emoji: '🌴', ex: 'Monkeys swing in the jungle.' },
  mountain: { ipa: '/ˈmaʊn.tən/', vi: 'Ngọn núi', emoji: '⛰️', ex: 'The mountain top has snow.' },
  hill: { ipa: '/hɪl/', vi: 'Ngọn đồi', emoji: '🌄', ex: 'We climbed up the green hill.' },
  river: { ipa: '/ˈrɪv.ər/', vi: 'Con sông', emoji: '🏞️', ex: 'Boats float along the river.' },
  lake: { ipa: '/leɪk/', vi: 'Hồ nước', emoji: '🏞️', ex: 'Ducks swim on the calm lake.' },
  pond: { ipa: '/pɒnd/', vi: 'Cái ao', emoji: '🐸', ex: 'Frogs sit by the pond.' },
  sea: { ipa: '/siː/', vi: 'Biển', emoji: '🌊', ex: 'The sea is blue and wide.' },
  ocean: { ipa: '/ˈoʊ.ʃən/', vi: 'Đại dương', emoji: '🌊', ex: 'Whales live in the deep ocean.' },
  beach: { ipa: '/biːtʃ/', vi: 'Bãi biển', emoji: '🏖️', ex: 'We build sandcastles on the beach.' },
  island: { ipa: '/ˈaɪ.lənd/', vi: 'Hòn đảo', emoji: '🏝️', ex: 'Palm trees grow on the island.' },
  desert: { ipa: '/ˈdez.ərt/', vi: 'Sa mạc', emoji: '🏜️', ex: 'The desert is hot and dry.' },
  rock: { ipa: '/rɒk/', vi: 'Hòn đá', emoji: '🪨', ex: 'Sit on the smooth rock.' },
  stone: { ipa: '/stoʊn/', vi: 'Viên đá', emoji: '🪨', ex: 'Skip a flat stone on water.' },
  sand: { ipa: '/sænd/', vi: 'Cát', emoji: '🏖️', ex: 'Warm sand tickles my toes.' },
  fire: { ipa: '/faɪər/', vi: 'Ngọn lửa', emoji: '🔥', ex: 'Stay warm near the fire.' },
  ice: { ipa: '/aɪs/', vi: 'Nước đá / Băng', emoji: '🧊', ex: 'Ice melts in the sun.' },
  weather: { ipa: '/ˈweð.ər/', vi: 'Thời tiết', emoji: '🌤️', ex: 'The weather is nice today.' },
  sky: { ipa: '/skaɪ/', vi: 'Bầu trời', emoji: '🌤️', ex: 'Birds fly in the blue sky.' },
  sun: { ipa: '/sʌn/', vi: 'Mặt trời', emoji: '☀️', ex: 'The bright sun is shining.' },
  sunny: { ipa: '/ˈsʌn.i/', vi: 'Trời nắng', emoji: '☀️', ex: 'Today is a sunny day.' },
  moon: { ipa: '/muːn/', vi: 'Mặt trăng', emoji: '🌙', ex: 'The full moon shines at night.' },
  star: { ipa: '/stɑːr/', vi: 'Ngôi sao', emoji: '⭐', ex: 'Twinkle little star in the sky.' },
  earth: { ipa: '/ɜːrθ/', vi: 'Trái Đất', emoji: '🌍', ex: 'We live on planet Earth.' },
  planet: { ipa: '/ˈplæn.ɪt/', vi: 'Hành tinh', emoji: '🪐', ex: 'Mars is the red planet.' },
  space: { ipa: '/speɪs/', vi: 'Vũ trụ / Không gian', emoji: '🌌', ex: 'Stars shine in outer space.' },
  cloud: { ipa: '/klaʊd/', vi: 'Đám mây', emoji: '☁️', ex: 'White clouds float in the sky.' },
  cloudy: { ipa: '/ˈklaʊ.di/', vi: 'Nhiều mây', emoji: '☁️', ex: 'It is cloudy this afternoon.' },
  rain: { ipa: '/reɪn/', vi: 'Cơn mưa', emoji: '🌧️', ex: 'Plants love gentle spring rain.' },
  rainy: { ipa: '/ˈreɪ.ni/', vi: 'Trời mưa', emoji: '🌧️', ex: 'Wear a raincoat on rainy days.' },
  snow: { ipa: '/snoʊ/', vi: 'Tuyết', emoji: '❄️', ex: 'White snow covers the ground.' },
  snowy: { ipa: '/ˈsnoʊ.i/', vi: 'Có tuyết', emoji: '❄️', ex: 'Children play on snowy hills.' },
  wind: { ipa: '/wɪnd/', vi: 'Cơn gió', emoji: '💨', ex: 'The cool wind blows gently.' },
  windy: { ipa: '/ˈwɪn.di/', vi: 'Nhiều gió', emoji: '💨', ex: 'A windy day is great for kites.' },
  storm: { ipa: '/stɔːrm/', vi: 'Cơn bão', emoji: '⛈️', ex: 'Stay inside during the storm.' },
  rainbow: { ipa: '/ˈreɪn.boʊ/', vi: 'Cầu vồng', emoji: '🌈', ex: 'The rainbow has seven colors.' },
  spring: { ipa: '/sprɪŋ/', vi: 'Mùa xuân', emoji: '🌸', ex: 'Flowers bloom in spring.' },
  summer: { ipa: '/ˈsʌm.ər/', vi: 'Mùa hè', emoji: '☀️', ex: 'We go to the beach in summer.' },
  autumn: { ipa: '/ˈɔː.təm/', vi: 'Mùa thu', emoji: '🍂', ex: 'Cool wind blows in autumn.' },
  fall: { ipa: '/fɔːl/', vi: 'Mùa thu / Rơi', emoji: '🍁', ex: 'Leaves change color in fall.' },
  winter: { ipa: '/ˈwɪn.tər/', vi: 'Mùa đông', emoji: '⛄', ex: 'Wear warm clothes in winter.' },
  color: { ipa: '/ˈkʌl.ər/', vi: 'Màu sắc', emoji: '🎨', ex: 'What is your favorite color?' },
  colour: { ipa: '/ˈkʌl.ər/', vi: 'Màu sắc', emoji: '🎨', ex: 'Paint with bright colours.' },
  red: { ipa: '/red/', vi: 'Màu đỏ', emoji: '🔴', ex: 'Strawberries are bright red.' },
  blue: { ipa: '/bluː/', vi: 'Màu xanh dương', emoji: '🔵', ex: 'The clear sky is blue.' },
  green: { ipa: '/ɡriːn/', vi: 'Màu xanh lá', emoji: '🟢', ex: 'Frogs and leaves are green.' },
  yellow: { ipa: '/ˈjel.oʊ/', vi: 'Màu vàng', emoji: '🟡', ex: 'Bananas are yellow.' },
  purple: { ipa: '/ˈpɜːr.pəl/', vi: 'Màu tím', emoji: '🟣', ex: 'She likes purple grapes.' },
  pink: { ipa: '/pɪŋk/', vi: 'Màu hồng', emoji: '💗', ex: 'The lotus flower is pink.' },
  white: { ipa: '/waɪt/', vi: 'Màu trắng', emoji: '⚪', ex: 'Clouds are fluffy and white.' },
  black: { ipa: '/blæk/', vi: 'Màu đen', emoji: '⚫', ex: 'Penguins have black feathers.' },
  brown: { ipa: '/braʊn/', vi: 'Màu nâu', emoji: '🟤', ex: 'Chocolate is brown.' },
  gray: { ipa: '/ɡreɪ/', vi: 'Màu xám', emoji: '🩶', ex: 'The elephant is gray.' },
  grey: { ipa: '/ɡreɪ/', vi: 'Màu xám', emoji: '🩶', ex: 'A grey cloud is in the sky.' },
  gold: { ipa: '/ɡoʊld/', vi: 'Màu vàng ánh kim', emoji: '🥇', ex: 'She won a gold medal.' },
  silver: { ipa: '/ˈsɪl.vər/', vi: 'Màu bạc', emoji: '🥈', ex: 'A silver star shines bright.' },

  // --- Common Adjectives, Verbs & Phrases ---
  happy: { ipa: '/ˈhæp.i/', vi: 'Vui vẻ / Hạnh phúc', emoji: '😊', ex: 'I feel very happy today.' },
  sad: { ipa: '/sæd/', vi: 'Buồn', emoji: '😢', ex: 'Do not feel sad.' },
  angry: { ipa: '/ˈæŋ.ɡri/', vi: 'Tức giận', emoji: '😠', ex: 'Take a deep breath when angry.' },
  tired: { ipa: '/ˈtaɪərd/', vi: 'Mệt mỏi', emoji: '😴', ex: 'Rest when you feel tired.' },
  hungry: { ipa: '/ˈhʌŋ.ɡri/', vi: 'Đói bụng', emoji: '😋', ex: 'I am hungry for lunch.' },
  thirsty: { ipa: '/ˈθɜːr.sti/', vi: 'Khát nước', emoji: '🥤', ex: 'Drink water when thirsty.' },
  brave: { ipa: '/breɪv/', vi: 'Dũng cảm', emoji: '🦁', ex: 'You are a brave kid.' },
  clever: { ipa: '/ˈklev.ər/', vi: 'Thông minh', emoji: '🧠', ex: 'That is a clever idea.' },
  smart: { ipa: '/smɑːrt/', vi: 'Thông minh', emoji: '🌟', ex: 'My sister is very smart.' },
  kind: { ipa: '/kaɪnd/', vi: 'Tốt bụng', emoji: '💖', ex: 'Be kind to everyone.' },
  cute: { ipa: '/kjuːt/', vi: 'Dễ thương', emoji: '🥰', ex: 'The little kitten is cute.' },
  beautiful: { ipa: '/ˈbjuː.tɪ.fəl/', vi: 'Đẹp / Xinh đẹp', emoji: '🌸', ex: 'What a beautiful rainbow!' },
  pretty: { ipa: '/ˈprɪt.i/', vi: 'Xinh xắn', emoji: '🌷', ex: 'She drew a pretty flower.' },
  handsome: { ipa: '/ˈhæn.səm/', vi: 'Đẹp trai', emoji: '😎', ex: 'My dad looks handsome.' },
  funny: { ipa: '/ˈfʌn.i/', vi: 'Vui nhộn / Hài hước', emoji: '😂', ex: 'The monkey is very funny.' },
  friendly: { ipa: '/ˈfrend.li/', vi: 'Thân thiện', emoji: '🤗', ex: 'Our class is friendly.' },
  big: { ipa: '/bɪɡ/', vi: 'To lớn', emoji: '🐘', ex: 'An elephant is very big.' },
  small: { ipa: '/smɔːl/', vi: 'Nhỏ bé', emoji: '🐜', ex: 'An ant is very small.' },
  little: { ipa: '/ˈlɪt.əl/', vi: 'Nhỏ nhắn', emoji: '🐣', ex: 'Look at the little bird.' },
  tall: { ipa: '/tɔːl/', vi: 'Cao', emoji: '🦒', ex: 'The giraffe is tall.' },
  short: { ipa: '/ʃɔːrt/', vi: 'Thấp / Ngắn', emoji: '📏', ex: 'The pencil is short.' },
  long: { ipa: '/lɒŋ/', vi: 'Dài', emoji: '🐍', ex: 'A river is very long.' },
  fast: { ipa: '/fæst/', vi: 'Nhanh', emoji: '⚡', ex: 'Rabbits can run fast.' },
  slow: { ipa: '/sloʊ/', vi: 'Chậm', emoji: '🐢', ex: 'Snails move very slow.' },
  hot: { ipa: '/hɒt/', vi: 'Nóng', emoji: '🔥', ex: 'Summer days are hot.' },
  cold: { ipa: '/koʊld/', vi: 'Lạnh', emoji: '❄️', ex: 'Ice water is cold.' },
  warm: { ipa: '/wɔːrm/', vi: 'Ấm áp', emoji: '☀️', ex: 'Spring sunshine feels warm.' },
  cool: { ipa: '/kuːl/', vi: 'Mát mẻ / Ngầu', emoji: '😎', ex: 'The autumn breeze is cool.' },
  new: { ipa: '/njuː/', vi: 'Mới', emoji: '✨', ex: 'I have a new school bag.' },
  old: { ipa: '/oʊld/', vi: 'Cũ / Già', emoji: '🕰️', ex: 'This big tree is very old.' },
  young: { ipa: '/jʌŋ/', vi: 'Trẻ', emoji: '🌱', ex: 'The young calf can walk.' },
  good: { ipa: '/ɡʊd/', vi: 'Tốt / Giỏi', emoji: '👍', ex: 'You did a good job!' },
  great: { ipa: '/ɡreɪt/', vi: 'Tuyệt vời', emoji: '🌟', ex: 'Have a great day!' },
  strong: { ipa: '/strɒŋ/', vi: 'Khỏe mạnh', emoji: '💪', ex: 'Milk makes bones strong.' },
  clean: { ipa: '/kliːn/', vi: 'Sạch sẽ', emoji: '🧼', ex: 'Keep your hands clean.' },
  dirty: { ipa: '/ˈdɜːr.ti/', vi: 'Bẩn', emoji: '🐾', ex: 'Wash your dirty shoes.' },
  sweet: { ipa: '/swiːt/', vi: 'Ngọt ngào', emoji: '🍯', ex: 'Ripe strawberries are sweet.' },
  sour: { ipa: '/saʊər/', vi: 'Chua', emoji: '🍋', ex: 'Green lemons are sour.' },
  soft: { ipa: '/sɒft/', vi: 'Mềm mại', emoji: '☁️', ex: 'The bunny has soft fur.' },
  hard: { ipa: '/hɑːrd/', vi: 'Cứng / Chăm chỉ', emoji: '🪨', ex: 'Rocks are very hard.' },
  heavy: { ipa: '/ˈhev.i/', vi: 'Nặng', emoji: '🏋️', ex: 'This box is heavy.' },
  light: { ipa: '/laɪt/', vi: 'Nhẹ / Ánh sáng', emoji: '💡', ex: 'A feather is very light.' },
  quiet: { ipa: '/ˈkwaɪ.ət/', vi: 'Yên tĩnh', emoji: '🤫', ex: 'Please be quiet in class.' },
  loud: { ipa: '/laʊd/', vi: 'To tiếng / Ồn', emoji: '📢', ex: 'Thunder can be loud.' },
  easy: { ipa: '/ˈiː.zi/', vi: 'Dễ dàng', emoji: '✅', ex: 'This English game is easy.' },
  difficult: { ipa: '/ˈdɪf.ɪ.kəlt/', vi: 'Khó', emoji: '🧩', ex: 'Practice makes difficult things easy.' },
  run: { ipa: '/rʌn/', vi: 'Chạy', emoji: '🏃', ex: 'We run in the park.' },
  walk: { ipa: '/wɔːk/', vi: 'Đi bộ', emoji: '🚶', ex: 'I walk to school.' },
  jump: { ipa: '/dʒʌmp/', vi: 'Nhảy', emoji: '🦘', ex: 'Jump as high as you can!' },
  swim: { ipa: '/swɪm/', vi: 'Bơi', emoji: '🏊', ex: 'Ducks swim on the pond.' },
  fly: { ipa: '/flaɪ/', vi: 'Bay', emoji: '🦅', ex: 'Birds fly across the sky.' },
  climb: { ipa: '/klaɪm/', vi: 'Leo trèo', emoji: '🧗', ex: 'Monkeys climb tall trees.' },
  dance: { ipa: '/dæns/', vi: 'Nhảy múa', emoji: '💃', ex: 'Let us dance to the music.' },
  sing: { ipa: '/sɪŋ/', vi: 'Ca hát', emoji: '🎤', ex: 'Sing a happy song.' },
  read: { ipa: '/riːd/', vi: 'Đọc', emoji: '📖', ex: 'I read stories every night.' },
  write: { ipa: '/raɪt/', vi: 'Viết', emoji: '✍️', ex: 'Write your name neatly.' },
  draw: { ipa: '/drɔː/', vi: 'Vẽ', emoji: '🎨', ex: 'Draw a cute cat.' },
  paint: { ipa: '/peɪnt/', vi: 'Tô màu / Vẽ sơn', emoji: '🖌️', ex: 'Paint a blue sky.' },
  listen: { ipa: '/ˈlɪs.ən/', vi: 'Lắng nghe', emoji: '👂', ex: 'Listen to the teacher.' },
  speak: { ipa: '/spiːk/', vi: 'Nói', emoji: '🗣️', ex: 'We speak English in class.' },
  talk: { ipa: '/tɔːk/', vi: 'Trò chuyện', emoji: '💬', ex: 'Talk kindly to your friends.' },
  eat: { ipa: '/iːt/', vi: 'Ăn', emoji: '🍽️', ex: 'Eat healthy fruit every day.' },
  drink: { ipa: '/drɪŋk/', vi: 'Uống', emoji: '🥤', ex: 'Drink milk in the morning.' },
  sleep: { ipa: '/sliːp/', vi: 'Ngủ', emoji: '😴', ex: 'Sleep early every night.' },
  wake: { ipa: '/weɪk/', vi: 'Thức dậy', emoji: '⏰', ex: 'I wake up at six.' },
  play: { ipa: '/pleɪ/', vi: 'Chơi', emoji: '🎮', ex: 'We play together happily.' },
  study: { ipa: '/ˈstʌd.i/', vi: 'Học tập', emoji: '📚', ex: 'Study hard every day.' },
  learn: { ipa: '/lɜːrn/', vi: 'Học hỏi', emoji: '🌟', ex: 'We learn new words today.' },
  help: { ipa: '/help/', vi: 'Giúp đỡ', emoji: '🤝', ex: 'I help my mom at home.' },
  love: { ipa: '/lʌv/', vi: 'Yêu thương', emoji: '❤️', ex: 'I love my family.' },
  like: { ipa: '/laɪk/', vi: 'Thích', emoji: '👍', ex: 'I like sweet apples.' },
  smile: { ipa: '/smaɪl/', vi: 'Mỉm cười', emoji: '😊', ex: 'Smile brightly every day!' },
  laugh: { ipa: '/læf/', vi: 'Cười tươi', emoji: '😄', ex: 'Funny jokes make us laugh.' },
  cry: { ipa: '/kraɪ/', vi: 'Khóc', emoji: '😢', ex: 'The baby began to cry.' },
  wash: { ipa: '/wɒʃ/', vi: 'Rửa / Giặt', emoji: '🧼', ex: 'Wash your hands well.' },
  open: { ipa: '/ˈoʊ.pən/', vi: 'Mở', emoji: '📖', ex: 'Open your English book.' },
  close: { ipa: '/kloʊz/', vi: 'Đóng', emoji: '🚪', ex: 'Close the window gently.' },
  look: { ipa: '/lʊk/', vi: 'Nhìn', emoji: '👀', ex: 'Look at the colorful rainbow.' },
  see: { ipa: '/siː/', vi: 'Nhìn thấy', emoji: '👁️', ex: 'I can see three birds.' },
  hear: { ipa: '/hɪr/', vi: 'Nghe thấy', emoji: '👂', ex: 'Can you hear the bell?' },
  smell: { ipa: '/smel/', vi: 'Ngửi', emoji: '🌸', ex: 'Roses smell wonderful.' },
  touch: { ipa: '/tʌtʃ/', vi: 'Chạm', emoji: '✋', ex: 'Touch your nose.' },
  buy: { ipa: '/baɪ/', vi: 'Mua', emoji: '🛒', ex: 'We buy fresh bread.' },
  give: { ipa: '/ɡɪv/', vi: 'Tặng / Đưa', emoji: '🎁', ex: 'Give your friend a smile.' },
  make: { ipa: '/meɪk/', vi: 'Làm / Tạo ra', emoji: '🛠️', ex: 'Let us make a paper plane.' },
  build: { ipa: '/bɪld/', vi: 'Xây dựng', emoji: '🧱', ex: 'Build a tower with blocks.' },
  ride: { ipa: '/raɪd/', vi: 'Cưỡi / Đạp xe', emoji: '🚲', ex: 'I ride my bike safely.' },
  drive: { ipa: '/draɪv/', vi: 'Lái xe', emoji: '🚗', ex: 'My mom can drive a car.' },
  catch: { ipa: '/kætʃ/', vi: 'Bắt / Chộp', emoji: '🤲', ex: 'Catch the ball quickly!' },
  throw: { ipa: '/θroʊ/', vi: 'Ném', emoji: '🤾', ex: 'Throw the ball to me.' },
  kick: { ipa: '/kɪk/', vi: 'Đá', emoji: '⚽', ex: 'Kick the football into the goal.' },
  sit: { ipa: '/sɪt/', vi: 'Ngồi', emoji: '🪑', ex: 'Please sit down.' },
  stand: { ipa: '/stænd/', vi: 'Đứng', emoji: '🧍', ex: 'Stand up tall.' },

  // --- Multi-word common kid phrases ---
  'ice cream': { ipa: '/ˈaɪs kriːm/', vi: 'Kem', emoji: '🍦', ex: 'I love chocolate ice cream.' },
  'teddy bear': { ipa: '/ˈted.i ber/', vi: 'Gấu bông', emoji: '🧸', ex: 'I hug my teddy bear.' },
  'hot dog': { ipa: '/ˈhɒt dɒɡ/', vi: 'Bánh mì xúc xích', emoji: '🌭', ex: 'He ate a hot dog.' },
  'fire truck': { ipa: '/ˈfaɪər trʌk/', vi: 'Xe cứu hỏa', emoji: '🚒', ex: 'The red fire truck is loud.' },
  'police car': { ipa: '/pəˈliːs kɑːr/', vi: 'Xe cảnh sát', emoji: '🚓', ex: 'A police car drove past.' },
  'school bus': { ipa: '/ˈskuːl bʌs/', vi: 'Xe đưa đón học sinh', emoji: '🚌', ex: 'The yellow school bus arrived.' },
  'living room': { ipa: '/ˈlɪv.ɪŋ ruːm/', vi: 'Phòng khách', emoji: '🛋️', ex: 'We sit in the living room.' },
  'dining room': { ipa: '/ˈdaɪ.nɪŋ ruːm/', vi: 'Phòng ăn', emoji: '🍽️', ex: 'Dinner is in the dining room.' },
  'pencil case': { ipa: '/ˈpen.səl keɪs/', vi: 'Hộp bút', emoji: '✏️', ex: 'Put pens in your pencil case.' },
  'polar bear': { ipa: '/ˈpoʊ.lər ber/', vi: 'Gấu Bắc Cực', emoji: '🐻‍❄️', ex: 'A polar bear lives on ice.' },
  'sea turtle': { ipa: '/ˈsiː ˌtɜːr.təl/', vi: 'Rùa biển', emoji: '🐢', ex: 'The sea turtle swims far.' },
  'french fries': { ipa: '/ˈfrentʃ fraɪz/', vi: 'Khoai tây chiên', emoji: '🍟', ex: 'Crispy french fries are tasty.' },
  'orange juice': { ipa: '/ˈɒr.ɪndʒ dʒuːs/', vi: 'Nước cam', emoji: '🧃', ex: 'Drink fresh orange juice.' },
  "o'clock": { ipa: '/əˈklɒk/', vi: 'Giờ đúng', emoji: '🕐', ex: "It is seven o'clock." }
};

// 2. Compact IPA Dictionary for broad everyday English coverage (prevents false typo triggers!)
const COMPACT_IPA = {
  // Pronouns, determiners, prepositions, conjunctions, auxiliaries
  a: '/ə/', an: '/æn/', the: '/ðə/', i: '/aɪ/', me: '/miː/', my: '/maɪ/', mine: '/maɪn/',
  you: '/juː/', your: '/jɔːr/', yours: '/jɔːrz/', he: '/hiː/', him: '/hɪm/', his: '/hɪz/',
  she: '/ʃiː/', her: '/hɜːr/', hers: '/hɜːrz/', it: '/ɪt/', its: '/ɪts/', we: '/wiː/',
  us: '/ʌs/', our: '/ɑːr/', ours: '/ɑːrz/', they: '/ðeɪ/', them: '/ðem/', their: '/ðer/',
  theirs: '/ðerz/', this: '/ðɪs/', that: '/ðæt/', these: '/ðiːz/', those: '/ðoʊz/',
  who: '/huː/', whom: '/huːm/', whose: '/huːz/', what: '/wɒt/', which: '/wɪtʃ/',
  where: '/wer/', when: '/wen/', why: '/waɪ/', how: '/haʊ/',
  am: '/æm/', is: '/ɪz/', are: '/ɑːr/', was: '/wɒz/', were: '/wɜːr/', be: '/biː/',
  been: '/biːn/', being: '/ˈbiː.ɪŋ/', have: '/hæv/', has: '/hæz/', had: '/hæd/',
  do: '/duː/', does: '/dʌz/', did: '/dɪd/', done: '/dʌn/', doing: '/ˈduː.ɪŋ/',
  can: '/kæn/', could: '/kʊd/', will: '/wɪl/', would: '/wʊd/', shall: '/ʃæl/',
  should: '/ʃʊd/', may: '/meɪ/', might: '/maɪt/', must: '/mʌst/',
  in: '/ɪn/', on: '/ɒn/', at: '/æt/', to: '/tuː/', for: '/fɔːr/', from: '/frɒm/',
  with: '/wɪð/', without: '/wɪˈðaʊt/', by: '/baɪ/', about: '/əˈbaʊt/', into: '/ˈɪn.tuː/',
  onto: '/ˈɒn.tuː/', over: '/ˈoʊ.vər/', under: '/ˈʌn.dər/', above: '/əˈbʌv/', below: '/bɪˈloʊ/',
  between: '/bɪˈtwiːn/', among: '/əˈmʌŋ/', behind: '/bɪˈhaɪnd/', near: '/nɪr/', far: '/fɑːr/',
  up: '/ʌp/', down: '/daʊn/', out: '/aʊt/', off: '/ɒf/', through: '/θruː/', across: '/əˈkrɒs/',
  along: '/əˈlɒŋ/', around: '/əˈraʊnd/', before: '/bɪˈfɔːr/', after: '/ˈæf.tər/',
  during: '/ˈdʊr.ɪŋ/', until: '/ʌnˈtɪl/', since: '/sɪns/', of: '/ɒv/', as: '/æz/',
  and: '/ænd/', or: '/ɔːr/', but: '/bʌt/', so: '/soʊ/', because: '/bɪˈkɒz/',
  if: '/ɪf/', than: '/ðæn/', then: '/ðen/', both: '/boʊθ/', either: '/ˈiː.ðər/',
  neither: '/ˈnaɪ.ðər/', not: '/nɒt/', no: '/noʊ/', yes: '/jes/', ok: '/ˌoʊˈkeɪ/',
  okay: '/ˌoʊˈkeɪ/', hello: '/həˈloʊ/', hi: '/haɪ/', bye: '/baɪ/', goodbye: '/ˌɡʊdˈbaɪ/',
  please: '/pliːz/', thanks: '/θæŋks/', sorry: '/ˈsɒr.i/', welcome: '/ˈwel.kəm/',

  // Numbers & Time
  zero: '/ˈzɪr.oʊ/', one: '/wʌn/', two: '/tuː/', three: '/θriː/', four: '/fɔːr/',
  five: '/faɪv/', six: '/sɪks/', seven: '/ˈsev.ən/', eight: '/eɪt/', nine: '/naɪn/',
  ten: '/ten/', eleven: '/ɪˈlev.ən/', twelve: '/twelv/', thirteen: '/ˌθɜːrˈtiːn/',
  fourteen: '/ˌfɔːrˈtiːn/', fifteen: '/ˌfɪfˈtiːn/', sixteen: '/ˌsɪksˈtiːn/',
  seventeen: '/ˌsev.ənˈtiːn/', eighteen: '/ˌeɪˈtiːn/', nineteen: '/ˌnaɪnˈtiːn/',
  twenty: '/ˈtwen.ti/', thirty: '/ˈθɜːr.ti/', forty: '/ˈfɔːr.ti/', fifty: '/ˈfɪf.ti/',
  sixty: '/ˈsɪk.sti/', seventy: '/ˈsev.ən.ti/', eighty: '/ˈeɪ.ti/', ninety: '/ˈnaɪn.ti/',
  hundred: '/ˈhʌn.drəd/', thousand: '/ˈθaʊ.zənd/', million: '/ˈmɪl.jən/',
  first: '/fɜːrst/', second: '/ˈsek.ənd/', third: '/θɜːrd/', fourth: '/fɔːrθ/',
  fifth: '/fɪfθ/', sixth: '/sɪksθ/', seventh: '/ˈsev.ənθ/', eighth: '/eɪtθ/',
  ninth: '/naɪnθ/', tenth: '/tenθ/', last: '/læst/', next: '/nekst/',
  time: '/taɪm/', day: '/deɪ/', night: '/naɪt/', morning: '/ˈmɔːr.nɪŋ/',
  afternoon: '/ˌæf.tərˈnuːn/', evening: '/ˈiːv.nɪŋ/', today: '/təˈdeɪ/',
  tomorrow: '/təˈmɒr.oʊ/', yesterday: '/ˈjes.tər.deɪ/', week: '/wiːk/',
  weekend: '/ˈwiːk.end/', month: '/mʌnθ/', year: '/jɪr/', hour: '/aʊər/',
  minute: '/ˈmɪn.ɪt/', monday: '/ˈmʌn.deɪ/', tuesday: '/ˈtuːz.deɪ/',
  wednesday: '/ˈwenz.deɪ/', thursday: '/ˈθɜːrz.deɪ/', friday: '/ˈfraɪ.deɪ/',
  saturday: '/ˈsæt.ər.deɪ/', sunday: '/ˈsʌn.deɪ/', january: '/ˈdʒæn.ju.er.i/',
  february: '/ˈfeb.ru.er.i/', march: '/mɑːrtʃ/', april: '/ˈeɪ.prəl/', june: '/dʒuːn/',
  july: '/dʒʊˈlaɪ/', august: '/ˈɔː.ɡəst/', september: '/sepˈtem.bər/',
  october: '/ɒkˈtoʊ.bər/', november: '/noʊˈvem.bər/', december: '/dɪˈsem.bər/',

  // Short & minimal-pair English words (critical so 3-5 letter words NEVER collide!)
  act: '/ækt/', add: '/æd/', age: '/eɪdʒ/', ago: '/əˈɡoʊ/', aid: '/eɪd/', aim: '/eɪm/',
  air: '/er/', all: '/ɔːl/', any: '/ˈen.i/', ape: '/eɪp/', arc: '/ɑːrk/', ark: '/ɑːrk/',
  ash: '/æʃ/', ask: '/æsk/', ate: '/eɪt/', axe: '/æks/', bad: '/bæd/', bake: '/beɪk/',
  band: '/bænd/', bar: '/bɑːr/', bark: '/bɑːrk/', barn: '/bɑːrn/', base: '/beɪs/',
  bath: '/bæθ/', bay: '/beɪ/', beak: '/biːk/', beam: '/biːm/', beat: '/biːt/',
  bell: '/bel/', belt: '/belt/', bend: '/bend/', best: '/best/', bet: '/bet/',
  bill: '/bɪl/', bin: '/bɪn/', bit: '/bɪt/', bite: '/baɪt/', blow: '/bloʊ/',
  bone: '/boʊn/', born: '/bɔːrn/', boss: '/bɒs/', bow: '/baʊ/', bug: '/bʌɡ/',
  bun: '/bʌn/', burn: '/bɜːrn/', bush: '/bʊʃ/', busy: '/ˈbɪz.i/', cage: '/keɪdʒ/',
  call: '/kɔːl/', calm: '/kɑːm/', came: '/keɪm/', camp: '/kæmp/', cane: '/keɪn/',
  cape: '/keɪp/', card: '/kɑːrd/', care: '/ker/', cart: '/kɑːrt/', case: '/keɪs/',
  cash: '/kæʃ/', cave: '/keɪv/', cell: '/sel/', cent: '/sent/', chat: '/tʃæt/',
  chin: '/tʃɪn/', chip: '/tʃɪp/', chop: '/tʃɒp/', clap: '/klæp/', clay: '/kleɪ/',
  clip: '/klɪp/', club: '/klʌb/', clue: '/kluː/', coal: '/koʊl/', code: '/koʊd/',
  coin: '/kɔɪn/', comb: '/koʊm/', come: '/kʌm/', cone: '/koʊn/', copy: '/ˈkɒp.i/',
  cord: '/kɔːrd/', core: '/kɔːr/', cost: '/kɒst/', cot: '/kɒt/', cozy: '/ˈkoʊ.zi/',
  crew: '/kruː/', crop: '/krɒp/', crow: '/kroʊ/', cube: '/kjuːb/', cure: '/kjʊr/',
  cut: '/kʌt/', dam: '/dæm/', damp: '/dæmp/', dare: '/der/', dark: '/dɑːrk/',
  date: '/deɪt/', dawn: '/dɔːn/', dead: '/ded/', deaf: '/def/', deal: '/diːl/',
  dear: '/dɪr/', deck: '/dek/', deep: '/diːp/', den: '/den/', dew: '/djuː/',
  dice: '/daɪs/', die: '/daɪ/', dig: '/dɪɡ/', dim: '/dɪm/', dip: '/dɪp/',
  dirt: '/dɜːrt/', dish: '/dɪʃ/', dive: '/daɪv/', dock: '/dɒk/', dome: '/doʊm/',
  dot: '/dɒt/', dove: '/dʌv/', drag: '/dræɡ/', drew: '/druː/', drop: '/drɒp/',
  dry: '/draɪ/', dust: '/dʌst/', duty: '/ˈduː.ti/', each: '/iːtʃ/', earn: '/ɜːrn/',
  east: '/iːst/', edge: '/edʒ/', else: '/els/', end: '/end/', even: '/ˈiː.vən/',
  ever: '/ˈev.ər/', exit: '/ˈek.sɪt/', fair: '/fer/', fake: '/feɪk/', fame: '/feɪm/',
  fan: '/fæn/', fare: '/fer/', fat: '/fæt/', fear: '/fɪr/', feed: '/fiːd/',
  feel: '/fiːl/', fell: '/fel/', felt: '/felt/', few: '/fjuː/', fig: '/fɪɡ/',
  file: '/faɪl/', fill: '/fɪl/', film: '/fɪlm/', find: '/faɪnd/', fine: '/faɪn/',
  fin: '/fɪn/', firm: '/fɜːrm/', fit: '/fɪt/', fix: '/fɪks/', flag: '/flæɡ/',
  flat: '/flæt/', flew: '/fluː/', flip: '/flɪp/', float: '/floʊt/', flow: '/floʊ/',
  foam: '/foʊm/', fog: '/fɒɡ/', fold: '/foʊld/', folk: '/foʊk/', fond: '/fɒnd/',
  fool: '/fuːl/', fort: '/fɔːrt/', foul: '/faʊl/', free: '/friː/', full: '/fʊl/',
  fun: '/fʌn/', fur: '/fɜːr/', gain: '/ɡeɪn/', gate: '/ɡeɪt/', gave: '/ɡeɪv/',
  gear: '/ɡɪr/', gem: '/dʒem/', get: '/ɡet/', glad: '/ɡlæd/', glow: '/ɡloʊ/',
  go: '/ɡoʊ/', goal: '/ɡoʊl/', god: '/ɡɒd/', gone: '/ɡɒn/', got: '/ɡɒt/',
  grab: '/ɡræb/', grin: '/ɡrɪn/', grip: '/ɡrɪp/', grow: '/ɡroʊ/', gum: '/ɡʌm/',
  guy: '/ɡaɪ/', gym: '/dʒɪm/', half: '/hæf/', hall: '/hɔːl/', ham: '/hæm/',
  hang: '/hæŋ/', hare: '/her/', harm: '/hɑːrm/', harp: '/hɑːrp/', hate: '/heɪt/',
  hay: '/heɪ/', heal: '/hiːl/', heap: '/hiːp/', heat: '/hiːt/', heel: '/hiːl/',
  held: '/held/', herb: '/hɜːrb/', herd: '/hɜːrd/', here: '/hɪr/', hero: '/ˈhɪr.oʊ/',
  hide: '/haɪd/', high: '/haɪ/', hike: '/haɪk/', hint: '/hɪnt/', hip: '/hɪp/',
  hire: '/haɪər/', hit: '/hɪt/', hive: '/haɪv/', hog: '/hɒɡ/', hold: '/hoʊld/',
  hole: '/hoʊl/', holy: '/ˈhoʊ.li/', hood: '/hʊd/', hook: '/hʊk/', hoop: '/huːp/',
  hop: '/hɒp/', hope: '/hoʊp/', horn: '/hɔːrn/', hose: '/hoʊz/', host: '/hoʊst/',
  hug: '/hʌɡ/', huge: '/hjuːdʒ/', hum: '/hʌm/', hunt: '/hʌnt/', hurt: '/hɜːrt/',
  hut: '/hʌt/', idea: '/aɪˈdiː.ə/', ill: '/ɪl/', inch: '/ɪntʃ/', ink: '/ɪŋk/',
  inn: '/ɪn/', iron: '/ˈaɪ.ərn/', item: '/ˈaɪ.təm/', jam: '/dʒæm/', jar: '/dʒɑːr/',
  jaw: '/dʒɔː/', jay: '/dʒeɪ/', jet: '/dʒet/', job: '/dʒɒb/', jog: '/dʒɒɡ/',
  join: '/dʒɔɪn/', joke: '/dʒoʊk/', joy: '/dʒɔɪ/', jug: '/dʒʌɡ/', just: '/dʒʌst/',
  keep: '/kiːp/', kept: '/kept/', knot: '/nɒt/', know: '/noʊ/', knew: '/njuː/',
  lab: '/læb/', lace: '/leɪs/', lack: '/læk/', lad: '/læd/', lady: '/ˈleɪ.di/',
  laid: '/leɪd/', land: '/lænd/', lane: '/leɪn/', lap: '/læp/', late: '/leɪt/',
  law: '/lɔː/', lawn: '/lɔːn/', lay: '/leɪ/', lazy: '/ˈleɪ.zi/', lead: '/liːd/',
  lean: '/liːn/', leap: '/liːp/', led: '/led/', left: '/left/', lend: '/lend/',
  less: '/les/', let: '/let/', lid: '/lɪd/', lie: '/laɪ/', life: '/laɪf/',
  lift: '/lɪft/', line: '/laɪn/', link: '/lɪŋk/', lip: '/lɪp/', list: '/lɪst/',
  lit: '/lɪt/', live: '/lɪv/', load: '/loʊd/', loaf: '/loʊf/', loan: '/loʊn/',
  log: '/lɒɡ/', lone: '/loʊn/', loop: '/luːp/', lord: '/lɔːrd/', lose: '/luːz/',
  loss: '/lɒs/', lost: '/lɒst/', lot: '/lɒt/', low: '/loʊ/', luck: '/lʌk/',
  lung: '/lʌŋ/', mad: '/mæd/', made: '/meɪd/', mail: '/meɪl/', main: '/meɪn/',
  male: '/meɪl/', mall: '/mɔːl/', mane: '/meɪn/', many: '/ˈmen.i/', mark: '/mɑːrk/',
  mask: '/mæsk/', mat: '/mæt/', mate: '/meɪt/', maze: '/meɪz/', mean: '/miːn/',
  meet: '/miːt/', melt: '/melt/', mend: '/mend/', menu: '/ˈmen.juː/', mess: '/mes/',
  met: '/met/', mice: '/maɪs/', mild: '/maɪld/', mile: '/maɪl/', mill: '/mɪl/',
  mind: '/maɪnd/', mint: '/mɪnt/', miss: '/mɪs/', mist: '/mɪst/', mix: '/mɪks/',
  mode: '/moʊd/', mole: '/moʊl/', mood: '/muːd/', mop: '/mɒp/', more: '/mɔːr/',
  most: '/moʊst/', moss: '/mɒs/', moth: '/mɒθ/', move: '/muːv/', much: '/mʌtʃ/',
  mud: '/mʌd/', mug: '/mʌɡ/', mule: '/mjuːl/', nail: '/neɪl/', name: '/neɪm/',
  nap: '/næp/', navy: '/ˈneɪ.vi/', neat: '/niːt/', need: '/niːd/', nest: '/nest/',
  net: '/net/', news: '/njuːz/', nice: '/naɪs/', nine: '/naɪn/', nod: '/nɒd/',
  none: '/nʌn/', noon: '/nuːn/', note: '/noʊt/', noun: '/naʊn/', now: '/naʊ/',
  nut: '/nʌt/', oak: '/oʊk/', oar: '/ɔːr/', oat: '/oʊt/', odd: '/ɒd/',
  oil: '/ɔɪl/', once: '/wʌns/', only: '/ˈoʊn.li/', oval: '/ˈoʊ.vəl/', oven: '/ˈʌv.ən/',
  own: '/oʊn/', ox: '/ɒks/', pace: '/peɪs/', pack: '/pæk/', pad: '/pæd/',
  paid: '/peɪd/', pail: '/peɪl/', pain: '/peɪn/', pair: '/per/', pale: '/peɪl/',
  palm: '/pɑːm/', part: '/pɑːrt/', pass: '/pæs/', past: '/pæst/', path: '/pæθ/',
  paw: '/pɔː/', pay: '/peɪ/', peak: '/piːk/', peel: '/piːl/', peer: '/pɪr/',
  peg: '/peɡ/', pick: '/pɪk/', pier: '/pɪr/', pile: '/paɪl/', pill: '/pɪl/',
  pin: '/pɪn/', pine: '/paɪn/', pipe: '/paɪp/', pit: '/pɪt/', plan: '/plæn/',
  plug: '/plʌɡ/', plus: '/plʌs/', poem: '/ˈpoʊ.əm/', poet: '/ˈpoʊ.ət/', point: '/pɔɪnt/',
  pole: '/poʊl/', poll: '/poʊl/', pool: '/puːl/', poor: '/pʊr/', pop: '/pɒp/',
  port: '/pɔːrt/', post: '/poʊst/', pour: '/pɔːr/', pray: '/preɪ/', pull: '/pʊl/',
  pump: '/pʌmp/', pure: '/pjʊr/', push: '/pʊʃ/', put: '/pʊt/', quiz: '/kwɪz/',
  race: '/reɪs/', rack: '/ræk/', raft: '/ræft/', rag: '/ræɡ/', rail: '/reɪl/',
  rake: '/reɪk/', ram: '/ræm/', ran: '/ræn/', rang: '/ræŋ/', rank: '/ræŋk/',
  rare: '/rer/', rate: '/reɪt/', raw: '/rɔː/', ray: '/reɪ/', real: '/riːl/',
  reap: '/riːp/', rear: '/rɪr/', reed: '/riːd/', reef: '/riːf/', rest: '/rest/',
  rib: '/rɪb/', rich: '/rɪtʃ/', rid: '/rɪd/', rig: '/rɪɡ/', rim: '/rɪm/',
  ring: '/rɪŋ/', rip: '/rɪp/', ripe: '/raɪp/', rise: '/raɪz/', risk: '/rɪsk/',
  roar: '/rɔːr/', robe: '/roʊb/', rod: '/rɒd/', rode: '/roʊd/', role: '/roʊl/',
  roll: '/roʊl/', root: '/ruːt/', rope: '/roʊp/', rot: '/rɒt/', row: '/roʊ/',
  rub: '/rʌb/', rude: '/ruːd/', rug: '/rʌɡ/', rule: '/ruːl/', rush: '/rʌʃ/',
  rust: '/rʌst/', sack: '/sæk/', safe: '/seɪf/', said: '/sed/', sail: '/seɪl/',
  sake: '/seɪk/', sale: '/seɪl/', same: '/seɪm/', sang: '/sæŋ/', sank: '/sæŋk/',
  sat: '/sæt/', save: '/seɪv/', saw: '/sɔː/', say: '/seɪ/', scar: '/skɑːr/',
  seat: '/siːt/', seem: '/siːm/', seen: '/siːn/', self: '/self/', sell: '/sel/',
  send: '/send/', sent: '/sent/', set: '/set/', sew: '/soʊ/', shed: '/ʃed/',
  shin: '/ʃɪn/', shop: '/ʃɒp/', shot: '/ʃɒt/', show: '/ʃoʊ/', shut: '/ʃʌt/',
  shy: '/ʃaɪ/', sick: '/sɪk/', side: '/saɪd/', sigh: '/saɪ/', sign: '/saɪn/',
  silk: '/sɪlk/', sill: '/sɪl/', sink: '/sɪŋk/', sip: '/sɪp/', sir: '/sɜːr/',
  site: '/saɪt/', size: '/saɪz/', ski: '/skiː/', skin: '/skɪn/', skip: '/skɪp/',
  slam: '/slæm/', slap: '/slæp/', sled: '/sled/', slid: '/slɪd/', slim: '/slɪm/',
  slip: '/slɪp/', slot: '/slɒt/', snap: '/snæp/', soak: '/soʊk/', soar: '/sɔːr/',
  sob: '/sɒb/', soda: '/ˈsoʊ.də/', soil: '/sɔɪl/', sold: '/soʊld/', sole: '/soʊl/',
  some: '/sʌm/', soon: '/suːn/', sore: '/sɔːr/', sort: '/sɔːrt/', soul: '/soʊl/',
  spin: '/spɪn/', spit: '/spɪt/', spot: '/spɒt/', stem: '/stem/', step: '/step/',
  stew: '/stuː/', stir: '/stɜːr/', stop: '/stɒp/', such: '/sʌtʃ/', suit: '/suːt/',
  sum: '/sʌm/', sung: '/sʌŋ/', sure: '/ʃʊr/', surf: '/sɜːrf/', tab: '/tæb/',
  tag: '/tæɡ/', tail: '/teɪl/', take: '/teɪk/', tale: '/teɪl/', tame: '/teɪm/',
  tank: '/tæŋk/', tap: '/tæp/', tape: '/teɪp/', task: '/tæsk/', team: '/tiːm/',
  tear: '/tɪr/', tell: '/tel/', tent: '/tent/', term: '/tɜːrm/', test: '/test/',
  text: '/tekst/', thin: '/θɪn/', thing: '/θɪŋ/', think: '/θɪŋk/', tick: '/tɪk/',
  tide: '/taɪd/', tie: '/taɪ/', tile: '/taɪl/', till: '/tɪl/', tin: '/tɪn/',
  tiny: '/ˈtaɪ.ni/', tip: '/tɪp/', tire: '/taɪər/', toad: '/toʊd/', toast: '/toʊst/',
  told: '/toʊld/', tone: '/toʊn/', took: '/tʊk/', tool: '/tuːl/', top: '/tɒp/',
  tore: '/tɔːr/', torn: '/tɔːrn/', toss: '/tɒs/', tour: '/tʊr/', tray: '/treɪ/',
  trim: '/trɪm/', trip: '/trɪp/', trot: '/trɒt/', true: '/truː/', tub: '/tʌb/',
  tube: '/tuːb/', tuck: '/tʌk/', tune: '/tuːn/', turn: '/tɜːrn/', twig: '/twɪɡ/',
  twin: '/twɪn/', type: '/taɪp/', ugly: '/ˈʌɡ.li/', unit: '/ˈjuː.nɪt/', upon: '/əˈpɒn/',
  use: '/juːz/', used: '/juːzd/', user: '/ˈjuː.zər/', vase: '/veɪs/', vast: '/væst/',
  vest: '/vest/', vet: '/vet/', view: '/vjuː/', vine: '/vaɪn/', vote: '/voʊt/',
  wade: '/weɪd/', wag: '/wæɡ/', wait: '/weɪt/', wand: '/wɒnd/', want: '/wɒnt/',
  war: '/wɔːr/', warn: '/wɔːrn/', wasp: '/wɒsp/', wave: '/weɪv/', wax: '/wæks/',
  way: '/weɪ/', weak: '/wiːk/', wear: '/wer/', web: '/web/', weed: '/wiːd/',
  weep: '/wiːp/', well: '/wel/', went: '/went/', west: '/west/', wet: '/wet/',
  whip: '/wɪp/', wide: '/waɪd/', wild: '/waɪld/', win: '/wɪn/', wing: '/wɪŋ/',
  wink: '/wɪŋk/', wipe: '/waɪp/', wire: '/waɪər/', wise: '/waɪz/', wish: '/wɪʃ/',
  woke: '/woʊk/', wood: '/wʊd/', wool: '/wʊl/', wore: '/wɔːr/', work: '/wɜːrk/',
  wrap: '/ræp/', yak: '/jæk/', yam: '/jæm/', yarn: '/jɑːrn/', yawn: '/jɔːn/',
  yell: '/jel/', yet: '/jet/', yolk: '/joʊk/', zone: '/zoʊn/',

  // Longer everyday school & general English words
  about: '/əˈbaʊt/', action: '/ˈæk.ʃən/', active: '/ˈæk.tɪv/', actor: '/ˈæk.tər/',
  actress: '/ˈæk.trəs/', address: '/əˈdres/', adult: '/ˈæd.ʌlt/', advice: '/ədˈvaɪs/',
  afraid: '/əˈfreɪd/', again: '/əˈɡen/', agree: '/əˈɡriː/', ahead: '/əˈhed/',
  alarm: '/əˈlɑːrm/', album: '/ˈæl.bəm/', alive: '/əˈlaɪv/', allow: '/əˈlaʊ/',
  almost: '/ˈɔːl.moʊst/', alone: '/əˈloʊn/', aloud: '/əˈlaʊd/', alphabet: '/ˈæl.fə.bet/',
  already: '/ɔːlˈred.i/', also: '/ˈɔːl.soʊ/', always: '/ˈɔːl.weɪz/', amazing: '/əˈmeɪ.zɪŋ/',
  ancient: '/ˈeɪn.ʃənt/', angel: '/ˈeɪn.dʒəl/', angle: '/ˈæŋ.ɡəl/', ankle: '/ˈæŋ.kəl/',
  another: '/əˈnʌð.ər/', anyone: '/ˈen.i.wʌn/', anything: '/ˈen.i.θɪŋ/', anywhere: '/ˈen.i.wer/',
  apartment: '/əˈpɑːrt.mənt/', appear: '/əˈpɪr/', area: '/ˈer.i.ə/', around: '/əˈraʊnd/',
  arrive: '/əˈraɪv/', arrow: '/ˈær.oʊ/', asleep: '/əˈsliːp/', attack: '/əˈtæk/',
  attend: '/əˈtend/', attention: '/əˈten.ʃən/', awake: '/əˈweɪk/', award: '/əˈwɔːrd/',
  awesome: '/ˈɔː.səm/', awful: '/ˈɔː.fəl/', bacon: '/ˈbeɪ.kən/', badge: '/bædʒ/',
  balance: '/ˈbæl.əns/', balcony: '/ˈbæl.kə.ni/', bamboo: '/bæmˈbuː/', bandage: '/ˈbæn.dɪdʒ/',
  barber: '/ˈbɑːr.bər/', basket: '/ˈbæs.kɪt/', battery: '/ˈbæt.ər.i/', battle: '/ˈbæt.əl/',
  beauty: '/ˈbjuː.ti/', become: '/bɪˈkʌm/', became: '/bɪˈkeɪm/', beetle: '/ˈbiː.təl/',
  begin: '/bɪˈɡɪn/', began: '/bɪˈɡæn/', behave: '/bɪˈheɪv/', believe: '/bɪˈliːv/',
  belong: '/bɪˈlɒŋ/', bench: '/bentʃ/', berry: '/ˈber.i/', beside: '/bɪˈsaɪd/',
  better: '/ˈbet.ər/', blanket: '/ˈblæŋ.kɪt/', blossom: '/ˈblɒs.əm/', blouse: '/blaʊs/',
  borrow: '/ˈbɒr.oʊ/', bottom: '/ˈbɒt.əm/', bounce: '/baʊns/', branch: '/bræntʃ/',
  breath: '/breθ/', breathe: '/briːð/', breeze: '/briːz/', brick: '/brɪk/',
  bright: '/braɪt/', bring: '/brɪŋ/', brought: '/brɔːt/', broken: '/ˈbroʊ.kən/',
  brush: '/brʌʃ/', bubble: '/ˈbʌb.əl/', bucket: '/ˈbʌk.ɪt/', buddy: '/ˈbʌd.i/',
  building: '/ˈbɪl.dɪŋ/', button: '/ˈbʌt.ən/', cabin: '/ˈkæb.ɪn/', cabbage: '/ˈkæb.ɪdʒ/',
  cactus: '/ˈkæk.təs/', calendar: '/ˈkæl.ən.dər/', camp: '/kæmp/', candle: '/ˈkæn.dəl/',
  cannon: '/ˈkæn.ən/', canoe: '/kəˈnuː/', canyon: '/ˈkæn.jən/', capital: '/ˈkæp.ɪ.təl/',
  captain: '/ˈkæp.tən/', careful: '/ˈker.fəl/', carpet: '/ˈkɑːr.pɪt/', carry: '/ˈkær.i/',
  cartoon: '/kɑːrˈtuːn/', catch: '/kætʃ/', caught: '/kɔːt/', ceiling: '/ˈsiː.lɪŋ/',
  celebrate: '/ˈsel.ə.breɪt/', center: '/ˈsen.tər/', centre: '/ˈsen.tər/', cereal: '/ˈsɪr.i.əl/',
  certain: '/ˈsɜːr.tən/', chain: '/tʃeɪn/', chalk: '/tʃɔːk/', champion: '/ˈtʃæm.pi.ən/',
  chance: '/tʃæns/', change: '/tʃeɪndʒ/', channel: '/ˈtʃæn.əl/', chapter: '/ˈtʃæp.tər/',
  character: '/ˈkær.ək.tər/', charge: '/tʃɑːrdʒ/', cheap: '/tʃiːp/', check: '/tʃek/',
  cheek: '/tʃiːk/', cheer: '/tʃɪr/', cheerful: '/ˈtʃɪr.fəl/', chess: '/tʃes/',
  chest: '/tʃest/', chew: '/tʃuː/', choice: '/tʃɔɪs/', choose: '/tʃuːz/',
  chose: '/tʃoʊz/', church: '/tʃɜːrtʃ/', circle: '/ˈsɜːr.kəl/', circus: '/ˈsɜːr.kəs/',
  citizen: '/ˈsɪt.ɪ.zən/', clear: '/klɪr/', clever: '/ˈklev.ər/', cliff: '/klɪf/',
  climate: '/ˈklaɪ.mət/', closet: '/ˈklɒz.ɪt/', cloth: '/klɒθ/', clown: '/klaʊn/',
  coach: '/koʊtʃ/', coast: '/koʊst/', collar: '/ˈkɒl.ər/', collect: '/kəˈlekt/',
  college: '/ˈkɒl.ɪdʒ/', colorful: '/ˈkʌl.ər.fəl/', comfort: '/ˈkʌm.fərt/', comic: '/ˈkɒm.ɪk/',
  common: '/ˈkɒm.ən/', company: '/ˈkʌm.pə.ni/', compare: '/kəmˈper/', complete: '/kəmˈpliːt/',
  concert: '/ˈkɒn.sɜːrt/', connect: '/kəˈnekt/', contest: '/ˈkɒn.test/', continue: '/kənˈtɪn.juː/',
  control: '/kənˈtroʊl/', corner: '/ˈkɔːr.nər/', correct: '/kəˈrekt/', cotton: '/ˈkɒt.ən/',
  cough: '/kɒf/', count: '/kaʊnt/', couple: '/ˈkʌp.əl/', courage: '/ˈkɜːr.ɪdʒ/',
  course: '/kɔːrs/', court: '/kɔːrt/', cover: '/ˈkʌv.ər/', cowboy: '/ˈkaʊ.bɔɪ/',
  cozy: '/ˈkoʊ.zi/', crack: '/kræk/', craft: '/kræft/', crash: '/kræʃ/',
  crawl: '/krɔːl/', crazy: '/ˈkreɪ.zi/', cream: '/kriːm/', create: '/kriˈeɪt/',
  creature: '/ˈkriː.tʃər/', creek: '/kriːk/', cricket: '/ˈkrɪk.ɪt/', cross: '/krɒs/',
  crowd: '/kraʊd/', crown: '/kraʊn/', cruel: '/ˈkruː.əl/', crumb: '/krʌm/',
  crush: '/krʌʃ/', crystal: '/ˈkrɪs.təl/', culture: '/ˈkʌl.tʃər/', cupboard: '/ˈkʌb.ərd/',
  curious: '/ˈkjʊr.i.əs/', curly: '/ˈkɜːr.li/', curtain: '/ˈkɜːr.tən/', curve: '/kɜːrv/',
  cushion: '/ˈkʊʃ.ən/', custom: '/ˈkʌs.təm/', cycle: '/ˈsaɪ.kəl/', daily: '/ˈdeɪ.li/',
  dairy: '/ˈder.i/', damage: '/ˈdæm.ɪdʒ/', danger: '/ˈdeɪn.dʒər/', dangerous: '/ˈdeɪn.dʒər.əs/',
  darkness: '/ˈdɑːrk.nəs/', decide: '/dɪˈsaɪd/', degree: '/dɪˈɡriː/', delay: '/dɪˈleɪ/',
  delicious: '/dɪˈlɪʃ.əs/', deliver: '/dɪˈlɪv.ər/', describe: '/dɪˈskraɪb/', design: '/dɪˈzaɪn/',
  dessert: '/dɪˈzɜːrt/', detail: '/ˈdiː.teɪl/', diamond: '/ˈdaɪ.mənd/', diary: '/ˈdaɪə.ri/',
  dictionary: '/ˈdɪk.ʃən.er.i/', different: '/ˈdɪf.ər.ənt/', digital: '/ˈdɪdʒ.ɪ.təl/',
  direct: '/dəˈrekt/', direction: '/dəˈrek.ʃən/', discover: '/dɪˈskʌv.ər/', discuss: '/dɪˈskʌs/',
  disease: '/dɪˈziːz/', distance: '/ˈdɪs.təns/', divide: '/dɪˈvaɪd/', double: '/ˈdʌb.əl/',
  doubt: '/daʊt/', dozen: '/ˈdʌz.ən/', dragon: '/ˈdræɡ.ən/', drama: '/ˈdrɑː.mə/',
  drawer: '/drɔːr/', dream: '/driːm/', drop: '/drɒp/', dryer: '/ˈdraɪ.ər/',
  dumpling: '/ˈdʌm.plɪŋ/', early: '/ˈɜːr.li/', earring: '/ˈɪr.rɪŋ/', easily: '/ˈiː.zəl.i/',
  effort: '/ˈef.ərt/', elbow: '/ˈel.boʊ/', electric: '/ɪˈlek.trɪk/', elevator: '/ˈel.ɪ.veɪ.tər/',
  email: '/ˈiː.meɪl/', empty: '/ˈemp.ti/', energy: '/ˈen.ər.dʒi/', engine: '/ˈen.dʒɪn/',
  enjoy: '/ɪnˈdʒɔɪ/', enough: '/ɪˈnʌf/', enter: '/ˈen.tər/', envelope: '/ˈen.və.loʊp/',
  equal: '/ˈiː.kwəl/', escape: '/ɪˈskeɪp/', event: '/ɪˈvent/', every: '/ˈev.ri/',
  everyone: '/ˈev.ri.wʌn/', everything: '/ˈev.ri.θɪŋ/', everywhere: '/ˈev.ri.wer/',
  exact: '/ɪɡˈzækt/', exam: '/ɪɡˈzæm/', example: '/ɪɡˈzæm.pəl/', excellent: '/ˈek.səl.ənt/',
  excited: '/ɪkˈsaɪ.tɪd/', exciting: '/ɪkˈsaɪ.tɪŋ/', exercise: '/ˈek.sər.saɪz/',
  expect: '/ɪkˈspekt/', expensive: '/ɪkˈspen.sɪv/', explain: '/ɪkˈspleɪn/', explore: '/ɪkˈsplɔːr/',
  extra: '/ˈek.strə/', eyebrow: '/ˈaɪ.braʊ/', factory: '/ˈfæk.tər.i/', fairy: '/ˈfer.i/',
  famous: '/ˈfeɪ.məs/', fancy: '/ˈfæn.si/', fantastic: '/fænˈtæs.tɪk/', fashion: '/ˈfæʃ.ən/',
  fasten: '/ˈfæs.ən/', faucet: '/ˈfɔː.sɪt/', favorite: '/ˈfeɪ.vər.ɪt/', favourite: '/ˈfeɪ.vər.ɪt/',
  feather: '/ˈfeð.ər/', feature: '/ˈfiː.tʃər/', fence: '/fens/', festival: '/ˈfes.tɪ.vəl/',
  fever: '/ˈfiː.vər/', field: '/fiːld/', fierce: '/fɪrs/', fight: '/faɪt/',
  figure: '/ˈfɪɡ.jər/', final: '/ˈfaɪ.nəl/', finally: '/ˈfaɪ.nəl.i/', finish: '/ˈfɪn.ɪʃ/',
  firework: '/ˈfaɪər.wɜːrk/', flashlight: '/ˈflæʃ.laɪt/', flavor: '/ˈfleɪ.vər/', flight: '/flaɪt/',
  flour: '/flaʊər/', flute: '/fluːt/', folder: '/ˈfoʊl.dər/', follow: '/ˈfɒl.oʊ/',
  foreign: '/ˈfɒr.ən/', forget: '/fərˈɡet/', forgot: '/fərˈɡɒt/', forgive: '/fərˈɡɪv/',
  forward: '/ˈfɔːr.wərd/', fountain: '/ˈfaʊn.tən/', frame: '/freɪm/', freeze: '/friːz/',
  fresh: '/freʃ/', fridge: '/frɪdʒ/', frighten: '/ˈfraɪ.tən/', front: '/frʌnt/',
  frozen: '/ˈfroʊ.zən/', future: '/ˈfjuː.tʃər/', galaxy: '/ˈɡæl.ək.si/', gallery: '/ˈɡæl.ər.i/',
  garage: '/ɡəˈrɑːʒ/', garbage: '/ˈɡɑːr.bɪdʒ/', gather: '/ˈɡæð.ər/', gentle: '/ˈdʒen.təl/',
  giant: '/ˈdʒaɪ.ənt/', giggle: '/ˈɡɪɡ.əl/', ginger: '/ˈdʒɪn.dʒər/', golden: '/ˈɡoʊl.dən/',
  goodbye: '/ˌɡʊdˈbaɪ/', grade: '/ɡreɪd/', grain: '/ɡreɪn/', grammar: '/ˈɡræm.ər/',
  grand: '/ɡrænd/', grateful: '/ˈɡreɪt.fəl/', gravity: '/ˈɡræv.ə.ti/', greedy: '/ˈɡriː.di/',
  greet: '/ɡriːt/', grill: '/ɡrɪl/', grocery: '/ˈɡroʊ.sər.i/', ground: '/ɡraʊnd/',
  group: '/ɡruːp/', guard: '/ɡɑːrd/', guess: '/ɡes/', guest: '/ɡest/',
  guide: '/ɡaɪd/', habit: '/ˈhæb.ɪt/', haircut: '/ˈher.kʌt/', hammer: '/ˈhæm.ər/',
  handle: '/ˈhæn.dəl/', happen: '/ˈhæp.ən/', harbor: '/ˈhɑːr.bər/', harvest: '/ˈhɑːr.vɪst/',
  health: '/helθ/', healthy: '/ˈhel.θi/', heaven: '/ˈhev.ən/', height: '/haɪt/',
  helpful: '/ˈhelp.fəl/', hidden: '/ˈhɪd.ən/', history: '/ˈhɪs.tər.i/', hobby: '/ˈhɒb.i/',
  hockey: '/ˈhɒk.i/', holiday: '/ˈhɒl.ə.deɪ/', hollow: '/ˈhɒl.oʊ/', honest: '/ˈɒn.ɪst/',
  homework: '/ˈhoʊm.wɜːrk/', horizon: '/həˈraɪ.zən/', horror: '/ˈhɒr.ər/', human: '/ˈhjuː.mən/',
  humble: '/ˈhʌm.bəl/', humor: '/ˈhjuː.mər/', hurry: '/ˈhɜːr.i/', husband: '/ˈhʌz.bənd/',
  igloo: '/ˈɪɡ.luː/', image: '/ˈɪm.ɪdʒ/', imagine: '/ɪˈmædʒ.ɪn/', important: '/ɪmˈpɔːr.tənt/',
  improve: '/ɪmˈpruːv/', include: '/ɪnˈkluːd/', indoor: '/ˈɪn.dɔːr/', insect: '/ˈɪn.sekt/',
  inside: '/ɪnˈsaɪd/', instead: '/ɪnˈsted/', instrument: '/ˈɪn.strə.mənt/', internet: '/ˈɪn.tər.net/',
  invent: '/ɪnˈvent/', invite: '/ɪnˈvaɪt/', kettle: '/ˈket.əl/', keyboard: '/ˈkiː.bɔːrd/',
  kingdom: '/ˈkɪŋ.dəm/', kitchen: '/ˈkɪtʃ.ɪn/', knight: '/naɪt/', knock: '/nɒk/',
  knowledge: '/ˈnɒl.ɪdʒ/', label: '/ˈleɪ.bəl/', ladder: '/ˈlæd.ər/', language: '/ˈlæŋ.ɡwɪdʒ/',
  lantern: '/ˈlæn.tərn/', laptop: '/ˈlæp.tɒp/', large: '/lɑːrdʒ/', later: '/ˈleɪ.tər/',
  laundry: '/ˈlɔːn.dri/', leader: '/ˈliː.dər/', leather: '/ˈleð.ər/', leave: '/liːv/',
  lecture: '/ˈlek.tʃər/', legend: '/ˈledʒ.ənd/', length: '/leŋθ/', lettuce: '/ˈlet.ɪs/',
  level: '/ˈlev.əl/', lightning: '/ˈlaɪt.nɪŋ/', limit: '/ˈlɪm.ɪt/', liquid: '/ˈlɪk.wɪd/',
  little: '/ˈlɪt.əl/', lively: '/ˈlaɪv.li/', local: '/ˈloʊ.kəl/', F: '',
  locker: '/ˈlɒk.ər/', lonely: '/ˈloʊn.li/', lovely: '/ˈlʌv.li/', lucky: '/ˈlʌk.i/',
  luggage: '/ˈlʌɡ.ɪdʒ/', machine: '/məˈʃiːn/', magazine: '/ˌmæɡ.əˈziːn/', magic: '/ˈmædʒ.ɪk/',
  magical: '/ˈmædʒ.ɪ.kəl/', magnet: '/ˈmæɡ.nət/', manage: '/ˈmæn.ɪdʒ/', manner: '/ˈmæn.ər/',
  marble: '/ˈmɑːr.bəl/', master: '/ˈmæs.tər/', match: '/mætʃ/', matter: '/ˈmæt.ər/',
  meadow: '/ˈmed.oʊ/', measure: '/ˈmeʒ.ər/', medal: '/ˈmed.əl/', medicine: '/ˈmed.ɪ.sən/',
  medium: '/ˈmiː.di.əm/', member: '/ˈmem.bər/', memory: '/ˈmem.ər.i/', message: '/ˈmes.ɪdʒ/',
  metal: '/ˈmet.əl/', middle: '/ˈmɪd.əl/', midnight: '/ˈmɪd.naɪt/', mighty: '/ˈmaɪ.ti/',
  modern: '/ˈmɒd.ərn/', moment: '/ˈmoʊ.mənt/', money: '/ˈmʌn.i/', monster: '/ˈmɒn.stər/',
  motion: '/ˈmoʊ.ʃən/', motor: '/ˈmoʊ.tər/', movie: '/ˈmuː.vi/', muffin: '/ˈmʌf.ɪn/',
  muscle: '/ˈmʌs.əl/', mystery: '/ˈmɪs.tər.i/', napkin: '/ˈnæp.kɪn/', narrow: '/ˈnær.oʊ/',
  nation: '/ˈneɪ.ʃən/', natural: '/ˈnætʃ.ər.əl/', naughty: '/ˈnɔː.ti/',
  nearby: '/ˌnɪrˈbaɪ/', nearly: '/ˈnɪr.li/', necklace: '/ˈnek.ləs/', needle: '/ˈniː.dəl/',
  neither: '/ˈnaɪ.ðər/', nephew: '/ˈnef.juː/', nervous: '/ˈnɜːr.vəs/', never: '/ˈnev.ər/',
  newspaper: '/ˈnjuːzˌpeɪ.pər/', niece: '/niːs/', nobody: '/ˈnoʊ.bɑː.di/', noise: '/nɔɪz/',
  noisy: '/ˈnɔɪ.zi/', normal: '/ˈnɔːr.məl/', north: '/nɔːrθ/', nothing: '/ˈnʌθ.ɪŋ/',
  notice: '/ˈnoʊ.tɪs/', novel: '/ˈnɒv.əl/', number: '/ˈnʌm.bər/', object: '/ˈɒb.dʒɪkt/',
  office: '/ˈɒf.ɪs/', often: '/ˈɒf.ən/', olive: '/ˈɒl.ɪv/', omelet: '/ˈɒm.lət/',
  online: '/ˌɒnˈlaɪn/', opinion: '/əˈpɪn.jən/', opposite: '/ˈɒp.ə.zɪt/', order: '/ˈɔːr.dər/',
  ostrich: '/ˈɒs.trɪtʃ/', other: '/ˈʌð.ər/', outdoor: '/ˈaʊt.dɔːr/', outside: '/ˌaʊtˈsaɪd/',
  oxygen: '/ˈɒk.sɪ.dʒən/', oyster: '/ˈɔɪ.stər/', package: '/ˈpæk.ɪdʒ/', paddle: '/ˈpæd.əl/',
  palace: '/ˈpæl.ɪs/', pancake: '/ˈpæn.keɪk/', parade: '/pəˈreɪd/', parcel: '/ˈpɑːr.səl/',
  pardon: '/ˈpɑːr.dən/', partner: '/ˈpɑːrt.nər/', passenger: '/ˈpæs.ən.dʒər/', passport: '/ˈpæs.pɔːrt/',
  patient: '/ˈpeɪ.ʃənt/', pattern: '/ˈpæt.ərn/', peanut: '/ˈpiː.nʌt/', pebble: '/ˈpeb.əl/',
  pedal: '/ˈped.əl/', pepper: '/ˈpep.ər/', perfect: '/ˈpɜːr.fekt/', perform: '/pərˈfɔːrm/',
  perhaps: '/pərˈhæps/', period: '/ˈpɪr.i.əd/', picnic: '/ˈpɪk.nɪk/', piece: '/piːs/',
  pirate: '/ˈpaɪ.rət/', pitcher: '/ˈpɪtʃ.ər/', planet: '/ˈplæn.ɪt/', plastic: '/ˈplæs.tɪk/',
  player: '/ˈpleɪ.ər/', pleasant: '/ˈplez.ənt/', pleasure: '/ˈpleʒ.ər/', plenty: '/ˈplen.ti/',
  pocket: '/ˈpɒk.ɪt/', point: '/pɔɪnt/', poison: '/ˈpɔɪ.zən/', polite: '/pəˈlaɪt/',
  popular: '/ˈpɒp.jə.lər/', possible: '/ˈpɒs.ə.bəl/', poster: '/ˈpoʊ.stər/', powder: '/ˈpaʊ.dər/',
  power: '/ˈpaʊ.ər/', practice: '/ˈpræk.tɪs/', praise: '/preɪz/', prefer: '/prɪˈfɜːr/',
  prepare: '/prɪˈper/',pretend: '/prɪˈtend/', price: '/praɪs/', pride: '/praɪd/',
  prize: '/praɪz/', problem: '/ˈprɒb.ləm/', project: '/ˈprɒdʒ.ekt/', promise: '/ˈprɒm.ɪs/',
  protect: '/prəˈtekt/', proud: '/praʊd/', public: '/ˈpʌb.lɪk/', puddle: '/ˈpʌd.əl/',
  puppet: '/ˈpʌp.ɪt/', purpose: '/ˈpɜːr.pəs/', purse: '/pɜːrs/', pyramid: '/ˈpɪr.ə.mɪd/',
  quarter: '/ˈkwɔːr.tər/', question: '/ˈkwes.tʃən/', quick: '/kwɪk/', quickly: '/ˈkwɪk.li/',
  quietly: '/ˈkwaɪ.ət.li/', quite: '/kwaɪt/', racket: '/ˈræk.ɪt/', radar: '/ˈreɪ.dɑːr/',
  railway: '/ˈreɪl.weɪ/', raincoat: '/ˈreɪn.koʊt/', raise: '/reɪz/', raisin: '/ˈreɪ.zən/',
  random: '/ˈræn.dəm/', reach: '/riːtʃ/', ready: '/ˈred.i/', really: '/ˈriː.ə.li/',
  reason: '/ˈriː.zən/', receive: '/rɪˈsiːv/', recipe: '/ˈres.ə.pi/', record: '/ˈrek.ɔːrd/',
  recycle: '/ˌriːˈsaɪ.kəl/', relax: '/rɪˈlæks/', remember: '/rɪˈmem.bər/', remove: '/rɪˈmuːv/',
  repair: '/rɪˈper/', repeat: '/rɪˈpiːt/', reply: '/rɪˈplaɪ/', report: '/rɪˈpɔːrt/',
  rescue: '/ˈres.kjuː/', respect: '/rɪˈspekt/', result: '/rɪˈzʌlt/', return: '/rɪˈtɜːrn/',
  reward: '/rɪˈwɔːrd/', safety: '/ˈseɪf.ti/', sailor: '/ˈseɪ.lər/', sandal: '/ˈsæn.dəl/',
  saucer: '/ˈsɔː.sər/', scale: '/skeɪl/', scare: '/sker/', scared: '/skerd/',
  scene: '/siːn/', schedule: '/ˈskedʒ.uːl/', scooter: '/ˈskuː.tər/', score: '/skɔːr/',
  screen: '/skriːn/', search: '/sɜːrtʃ/', season: '/ˈsiː.zən/', second: '/ˈsek.ənd/',
  secret: '/ˈsiː.krət/', select: '/səˈlekt/', shadow: '/ˈʃæd.oʊ/', shake: '/ʃeɪk/',
  shape: '/ʃeɪp/', share: '/ʃer/', sharp: '/ʃɑːrp/', shelf: '/ʃelf/',
  shell: '/ʃel/', shelter: '/ˈʃel.tər/', shine: '/ʃaɪn/', shiny: '/ˈʃaɪ.ni/',
  shock: '/ʃɒk/', shower: '/ˈʃaʊ.ər/', sight: '/saɪt/', signal: '/ˈsɪɡ.nəl/',
  silent: '/ˈsaɪ.lənt/', silly: '/ˈsɪl.i/', simple: '/ˈsɪm.pəl/', single: '/ˈsɪŋ.ɡəl/',
  skate: '/skeɪt/', skateboard: '/ˈskeɪt.bɔːrd/', skill: '/skɪl/', sleepy: '/ˈsliː.pi/',
  slice: '/slaɪs/', slide: '/slaɪd/', slowly: '/ˈsloʊ.li/', smooth: '/smuːð/',
  snack: '/snæk/', sneeze: '/sniːz/', snowman: '/ˈsnoʊ.mæn/', soldier: '/ˈsoʊl.dʒər/',
  solid: '/ˈsɒl.ɪd/', solve: '/sɒlv/', someone: '/ˈsʌm.wʌn/', something: '/ˈsʌm.θɪŋ/',
  sometimes: '/ˈsʌm.taɪmz/', somewhere: '/ˈsʌm.wer/', sound: '/saʊnd/', south: '/saʊθ/',
  sparkle: '/ˈspɑːr.kəl/', special: '/ˈspeʃ.əl/', speed: '/spiːd/', spell: '/spel/',
  spend: '/spend/', spice: '/spaɪs/', spicy: '/ˈspaɪ.si/', splash: '/splæʃ/',
  sponge: '/spʌndʒ/', square: '/skwer/', stadium: '/ˈsteɪ.di.əm/', stage: '/steɪdʒ/',
  stair: '/ster/', stairs: '/sterz/', stamp: '/stæmp/', start: '/stɑːrt/',
  statue: '/ˈstætʃ.uː/', stay: '/steɪ/', steady: '/ˈsted.i/', steam: '/stiːm/',
  steel: '/stiːl/', steep: '/stiːp/', stick: '/stɪk/', sticky: '/ˈstɪk.i/',
  still: '/stɪl/', stomach: '/ˈstʌm.ək/', strange: '/streɪndʒ/', stranger: '/ˈstreɪn.dʒər/',
  straw: '/strɔː/', stream: '/striːm/', strength: '/streŋθ/', stretch: '/stretʃ/',
  strict: '/strɪkt/', string: '/strɪŋ/', stripe: '/straɪp/', subject: '/ˈsʌb.dʒekt/',
  success: '/səkˈses/', sudden: '/ˈsʌd.ən/', suddenly: '/ˈsʌd.ən.li/', suitcase: '/ˈsuːt.keɪs/',
  sunrise: '/ˈsʌn.raɪz/', sunset: '/ˈsʌn.set/', sunshine: '/ˈsʌn.ʃaɪn/', super: '/ˈsuː.pər/',
  supper: '/ˈsʌp.ər/', support: '/səˈpɔːrt/', suppose: '/səˈpoʊz/', surface: '/ˈsɜːr.fɪs/',
  surprise: '/sərˈpraɪz/', switch: '/swɪtʃ/', symbol: '/ˈsɪm.bəl/', system: '/ˈsɪs.təm/',
  tablet: '/ˈtæb.lət/', tailor: '/ˈteɪ.lər/', talent: '/ˈtæl.ənt/', target: '/ˈtɑːr.ɡɪt/',
  taste: '/teɪst/', tasty: '/ˈteɪ.sti/', teach: '/tiːtʃ/', taught: '/tɔːt/',
  teapot: '/ˈtiː.pɒt/', temple: '/ˈtem.pəl/', terrible: '/ˈter.ə.bəl/', theater: '/ˈθiː.ə.tər/',
  theatre: '/ˈθɪə.tər/', thick: '/θɪk/', thief: '/θiːf/', throat: '/θroʊt/',
  thumb: '/θʌm/', thunder: '/ˈθʌn.dər/', ticket: '/ˈtɪk.ɪt/', tidy: '/ˈtaɪ.di/',
  tight: '/taɪt/', tissue: '/ˈtɪʃ.uː/', title: '/ˈtaɪ.təl/', together: '/təˈɡeð.ər/',
  toilet: '/ˈtɔɪ.lət/', tonight: '/təˈnaɪt/', topic: '/ˈtɒp.ɪk/', torch: '/tɔːrtʃ/',
  total: '/ˈtoʊ.təl/', tourist: '/ˈtʊr.ɪst/', toward: '/tɔːrd/', tower: '/ˈtaʊ.ər/',
  track: '/træk/', traffic: '/ˈtræf.ɪk/', travel: '/ˈtræv.əl/', treasure: '/ˈtreʒ.ər/',
  treat: '/triːt/', triangle: '/ˈtraɪ.æŋ.ɡəl/', trick: '/trɪk/', trophy: '/ˈtroʊ.fi/',
  trouble: '/ˈtrʌb.əl/', trumpet: '/ˈtrʌm.pɪt/', trunk: '/trʌŋk/', trust: '/trʌst/',
  truth: '/truːθ/', tunnel: '/ˈtʌn.əl/', turkey: '/ˈtɜːr.ki/', uniform: '/ˈjuː.nə.fɔːrm/',
  unicorn: '/ˈjuː.nɪ.kɔːrn/', unique: '/juˈniːk/', universe: '/ˈjuː.nə.vɜːrs/',
  useful: '/ˈjuːs.fəl/', usual: '/ˈjuː.ʒu.əl/', usually: '/ˈjuː.ʒu.ə.li/',
  vacation: '/veɪˈkeɪ.ʃən/', valley: '/ˈvæl.i/', value: '/ˈvæl.juː/', vanilla: '/vəˈnɪl.ə/',
  video: '/ˈvɪd.i.oʊ/', visit: '/ˈvɪz.ɪt/', visitor: '/ˈvɪz.ɪ.tər/', voice: '/vɔɪs/',
  volcano: '/vɒlˈkeɪ.noʊ/', waiter: '/ˈweɪ.tər/', wallet: '/ˈwɒl.ɪt/', walnut: '/ˈwɔːl.nʌt/',
  wander: '/ˈwɒn.dər/', wardrobe: '/ˈwɔːr.droʊb/', waterfall: '/ˈwɔː.tər.fɔːl/',
  wealth: '/welθ/', weapon: '/ˈwep.ən/', website: '/ˈweb.saɪt/', wedding: '/ˈwed.ɪŋ/',
  weight: '/weɪt/', whistle: '/ˈwɪs.əl/', whole: '/hoʊl/', wicked: '/ˈwɪk.ɪd/',
  winner: '/ˈwɪn.ər/', wisdom: '/ˈwɪz.dəm/', wizard: '/ˈwɪz.ərd/', wonder: '/ˈwʌn.dər/',
  wonderful: '/ˈwʌn.dər.fəl/', wooden: '/ˈwʊd.ən/', world: '/wɜːrld/', worry: '/ˈwɜːr.i/',
  worth: '/wɜːrθ/', wrist: '/rɪst/', wrong: '/rɒŋ/', xylophone: '/ˈzaɪ.lə.foʊn/',
  yogurt: '/ˈjoʊ.ɡərt/', युवा: '', zipper: '/ˈzɪp.ər/'
};
delete COMPACT_IPA.F;
delete COMPACT_IPA['युवा'];

// Clean lookup helper
function lookupExactBase(lower) {
  if (RICH_DICTIONARY[lower]) {
    const r = RICH_DICTIONARY[lower];
    return {
      ipa: r.ipa,
      vi: r.vi || '',
      emoji: r.emoji || '⭐',
      example: r.ex || ''
    };
  }
  if (COMPACT_IPA[lower]) {
    return {
      ipa: COMPACT_IPA[lower],
      vi: '',
      emoji: '⭐',
      example: ''
    };
  }
  return null;
}

// 3. Morphological Inflection Resolver (recognizes plurals, -ed, -ing, -er, -est, -ly accurately!)
function stripSlashes(ipa) {
  return (ipa || '').replace(/^\/|\/$/g, '');
}

function appendPluralIpa(baseIpa) {
  const core = stripSlashes(baseIpa);
  if (/(s|z|ʃ|ʒ|tʃ|dʒ)$/.test(core)) return `/${core}ɪz/`;
  if (/(p|t|k|f|θ)$/.test(core)) return `/${core}s/`;
  return `/${core}z/`;
}

function appendPastIpa(baseIpa) {
  const core = stripSlashes(baseIpa);
  if (/(t|d)$/.test(core)) return `/${core}ɪd/`;
  if (/(p|k|f|θ|s|ʃ|tʃ)$/.test(core)) return `/${core}t/`;
  return `/${core}d/`;
}

function resolveInflectedWord(lower) {
  const exact = lookupExactBase(lower);
  if (exact) return exact;

  // Contractions
  const contractions = {
    "don't": '/doʊnt/', "doesn't": '/ˈdʌz.ənt/', "didn't": '/ˈdɪd.ənt/',
    "can't": '/kænt/', "couldn't": '/ˈkʊd.ənt/', "won't": '/woʊnt/',
    "wouldn't": '/ˈwʊd.ənt/', "shouldn't": '/ˈʃʊd.ənt/', "isn't": '/ˈɪz.ənt/',
    "aren't": '/ˈɑːr.ənt/', "wasn't": '/ˈwɒz.ənt/', "weren't": '/ˈwɜːr.ənt/',
    "haven't": '/ˈhæv.ənt/', "hasn't": '/ˈhæz.ənt/', "i'm": '/aɪm/',
    "you're": '/jʊr/', "he's": '/hiːz/', "she's": '/ʃiːz/', "it's": '/ɪts/',
    "we're": '/wɪr/', "they're": '/ðer/', "i've": '/aɪv/', "i'll": '/aɪl/',
    "let's": '/lets/', "that's": '/ðæts/', "what's": '/wɒts/', "there's": '/ðerz/'
  };
  if (contractions[lower]) {
    return { ipa: contractions[lower], vi: '', emoji: '⭐', example: '' };
  }

  // -ies -> -y (babies -> baby, cherries -> cherry)
  if (lower.endsWith('ies') && lower.length > 4) {
    const base = lookupExactBase(lower.slice(0, -3) + 'y');
    if (base) return { ...base, ipa: `/${stripSlashes(base.ipa)}z/`, example: '' };
  }
  // -ves -> -f / -fe (wolves -> wolf, knives -> knife)
  if (lower.endsWith('ves') && lower.length > 4) {
    const b1 = lookupExactBase(lower.slice(0, -3) + 'f');
    if (b1) return { ...b1, ipa: `/${stripSlashes(b1.ipa).replace(/f$/, 'vz')}/`, example: '' };
    const b2 = lookupExactBase(lower.slice(0, -3) + 'fe');
    if (b2) return { ...b2, ipa: `/${stripSlashes(b2.ipa).replace(/f$/, 'vz')}/`, example: '' };
  }
  // -es -> base (boxes -> box, buses -> bus, watches -> watch, tomatoes -> tomato)
  if (lower.endsWith('es') && lower.length > 3) {
    const stem = lower.slice(0, -2);
    const bEs = lookupExactBase(stem);
    if (bEs && /(s|x|z|ch|sh|o)$/.test(stem)) {
      return { ...bEs, ipa: appendPluralIpa(bEs.ipa), example: '' };
    }
  }
  // -s -> base (cats -> cat, dogs -> dog, cars -> car, apples -> apple)
  if (lower.endsWith('s') && !lower.endsWith('ss') && lower.length > 2) {
    const bS = lookupExactBase(lower.slice(0, -1));
    if (bS) return { ...bS, ipa: appendPluralIpa(bS.ipa), example: '' };
  }
  // -ied -> -y (studied -> study, cried -> cry)
  if (lower.endsWith('ied') && lower.length > 4) {
    const bIed = lookupExactBase(lower.slice(0, -3) + 'y');
    if (bIed) return { ...bIed, ipa: `/${stripSlashes(bIed.ipa)}d/`, example: '' };
  }
  // -ed -> base / base+'e' / undoubled consonant (played -> play, baked -> bake, stopped -> stop)
  if (lower.endsWith('ed') && lower.length > 3) {
    const stem = lower.slice(0, -2);
    const bEd = lookupExactBase(stem);
    if (bEd) return { ...bEd, ipa: appendPastIpa(bEd.ipa), example: '' };
    const bE = lookupExactBase(lower.slice(0, -1)); // baked -> bake
    if (bE) return { ...bE, ipa: appendPastIpa(bE.ipa), example: '' };
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      const bDouble = lookupExactBase(stem.slice(0, -1));
      if (bDouble) return { ...bDouble, ipa: appendPastIpa(bDouble.ipa), example: '' };
    }
  }
  // -ing -> base / base+'e' / undoubled consonant (jumping -> jump, making -> make, running -> run)
  if (lower.endsWith('ing') && lower.length > 4) {
    const stem = lower.slice(0, -3);
    const bIng = lookupExactBase(stem);
    if (bIng) return { ...bIng, ipa: `/${stripSlashes(bIng.ipa)}ɪŋ/`, example: '' };
    const bIngE = lookupExactBase(stem + 'e');
    if (bIngE) return { ...bIngE, ipa: `/${stripSlashes(bIngE.ipa)}ɪŋ/`, example: '' };
    if (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2]) {
      const bIngD = lookupExactBase(stem.slice(0, -1));
      if (bIngD) return { ...bIngD, ipa: `/${stripSlashes(bIngD.ipa)}ɪŋ/`, example: '' };
    }
  }
  // -er / -est / -ly
  if (lower.endsWith('er') && lower.length > 4) {
    const stem = lower.slice(0, -2);
    const bEr = lookupExactBase(stem) || lookupExactBase(stem + 'e')
      || (stem.endsWith('i') ? lookupExactBase(stem.slice(0, -1) + 'y') : null)
      || (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2] ? lookupExactBase(stem.slice(0, -1)) : null);
    if (bEr) return { ...bEr, ipa: `/${stripSlashes(bEr.ipa)}ər/`, example: '' };
  }
  if (lower.endsWith('est') && lower.length > 5) {
    const stem = lower.slice(0, -3);
    const bEst = lookupExactBase(stem) || lookupExactBase(stem + 'e')
      || (stem.endsWith('i') ? lookupExactBase(stem.slice(0, -1) + 'y') : null)
      || (stem.length >= 3 && stem[stem.length - 1] === stem[stem.length - 2] ? lookupExactBase(stem.slice(0, -1)) : null);
    if (bEst) return { ...bEst, ipa: `/${stripSlashes(bEst.ipa)}ɪst/`, example: '' };
  }
  if (lower.endsWith('ly') && lower.length > 4) {
    const stem = lower.slice(0, -2);
    const bLy = lookupExactBase(stem) || (stem.endsWith('i') ? lookupExactBase(stem.slice(0, -1) + 'y') : null);
    if (bLy) return { ...bLy, ipa: `/${stripSlashes(bLy.ipa)}li/`, example: '' };
  }

  return null;
}

// 4. Upgraded G2P IPA Rule Generator for Arbitrary Single Words & Phrases
function generateSingleWordIpa(rawWord) {
  const clean = rawWord.toLowerCase().trim();
  if (!clean) return '';

  const known = resolveInflectedWord(clean);
  if (known && known.ipa) return stripSlashes(known.ipa);

  let w = clean;

  // Silent letter patterns at word boundaries
  w = w.replace(/^kn/, 'n')
       .replace(/^wr/, 'r')
       .replace(/^wh/, 'w')
       .replace(/^gn/, 'n')
       .replace(/^ps/, 's')
       .replace(/mb$/, 'm');

  // Magic-e long vowel pattern at end of word (e.g., make, bike, home, cute, lake)
  w = w.replace(/([bcdfghjklmnpqrstvwxyz])a([bcdfghjklmnpqrstvwxyz])e$/, '$1eɪ$2')
       .replace(/([bcdfghjklmnpqrstvwxyz])i([bcdfghjklmnpqrstvwxyz])e$/, '$1aɪ$2')
       .replace(/([bcdfghjklmnpqrstvwxyz])o([bcdfghjklmnpqrstvwxyz])e$/, '$1oʊ$2')
       .replace(/([bcdfghjklmnpqrstvwxyz])u([bcdfghjklmnpqrstvwxyz])e$/, '$1juː$2');

  // Suffixes & multi-letter clusters (longest first so 'tch' doesn't become 'ttʃ'!)
  const rules = [
    { pattern: /tch/g, ipa: 'tʃ' },
    { pattern: /dge/g, ipa: 'dʒ' },
    { pattern: /tion\b/g, ipa: 'ʃən' },
    { pattern: /sion\b/g, ipa: 'ʒən' },
    { pattern: /ture\b/g, ipa: 'tʃər' },
    { pattern: /sure\b/g, ipa: 'ʒər' },
    { pattern: /cious\b/g, ipa: 'ʃəs' },
    { pattern: /tious\b/g, ipa: 'ʃəs' },
    { pattern: /ous\b/g, ipa: 'əs' },
    { pattern: /able\b/g, ipa: 'əbəl' },
    { pattern: /ible\b/g, ipa: 'əbəl' },
    { pattern: /ness\b/g, ipa: 'nəs' },
    { pattern: /ment\b/g, ipa: 'mənt' },
    { pattern: /less\b/g, ipa: 'ləs' },
    { pattern: /ful\b/g, ipa: 'fəl' },
    { pattern: /ing\b/g, ipa: 'ɪŋ' },
    { pattern: /igh/g, ipa: 'aɪ' },
    { pattern: /ough\b/g, ipa: 'oʊ' },
    { pattern: /augh/g, ipa: 'ɔː' },
    { pattern: /ould\b/g, ipa: 'ʊd' },
    { pattern: /([bcdfghjklmnpqrstvwxyz])le\b/g, ipa: '$1əl' },
    { pattern: /ph/g, ipa: 'f' },
    { pattern: /sh/g, ipa: 'ʃ' },
    { pattern: /ch/g, ipa: 'tʃ' },
    { pattern: /th/g, ipa: 'θ' },
    { pattern: /ck/g, ipa: 'k' },
    { pattern: /qu/g, ipa: 'kw' },
    { pattern: /ng\b/g, ipa: 'ŋ' },
    { pattern: /nk/g, ipa: 'ŋk' },
    { pattern: /ook/g, ipa: 'ʊk' },
    { pattern: /ood/g, ipa: 'ʊd' },
    { pattern: /ee/g, ipa: 'iː' },
    { pattern: /ea/g, ipa: 'iː' },
    { pattern: /oo/g, ipa: 'uː' },
    { pattern: /oa/g, ipa: 'oʊ' },
    { pattern: /ou/g, ipa: 'aʊ' },
    { pattern: /ow\b/g, ipa: 'oʊ' },
    { pattern: /ow/g, ipa: 'aʊ' },
    { pattern: /oi/g, ipa: 'ɔɪ' },
    { pattern: /oy/g, ipa: 'ɔɪ' },
    { pattern: /ai/g, ipa: 'eɪ' },
    { pattern: /ay/g, ipa: 'eɪ' },
    { pattern: /au/g, ipa: 'ɔː' },
    { pattern: /aw/g, ipa: 'ɔː' },
    { pattern: /ew/g, ipa: 'uː' },
    { pattern: /ar/g, ipa: 'ɑːr' },
    { pattern: /er\b/g, ipa: 'ər' },
    { pattern: /or\b/g, ipa: 'ər' },
    { pattern: /ir/g, ipa: 'ɜːr' },
    { pattern: /ur/g, ipa: 'ɜːr' },
    { pattern: /or/g, ipa: 'ɔːr' },
    { pattern: /ce\b/g, ipa: 's' },
    { pattern: /ci/g, ipa: 'sɪ' },
    { pattern: /cy\b/g, ipa: 'si' },
    { pattern: /ge\b/g, ipa: 'dʒ' }
  ];

  for (const r of rules) {
    w = w.replace(r.pattern, r.ipa);
  }

  // Drop silent trailing 'e' if word has other vowels
  if (w.length > 3 && /[aeiouæɪɒʌəː]/.test(w.slice(0, -1))) {
    w = w.replace(/e\b/, '');
  }

  // Remaining single consonants & vowels
  w = w.replace(/c/g, 'k')
       .replace(/j/g, 'dʒ')
       .replace(/x/g, 'ks')
       .replace(/y\b/g, 'i')
       .replace(/y/g, 'j')
       .replace(/a/g, 'æ')
       .replace(/i/g, 'ɪ')
       .replace(/o/g, 'ɒ')
       .replace(/u/g, 'ʌ');

  // Deduplicate accidental geminate consonants in English IPA (e.g. bb -> b, pp -> p, ll -> l)
  w = w.replace(/([bdfɡklmnprstvz])\1+/g, '$1');

  const hasStress = w.includes('ˈ');
  return `${!hasStress && clean.length > 4 ? 'ˈ' : ''}${w}`;
}

function generateEnglishIpa(phrase) {
  const parts = String(phrase || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '//';
  const ipas = parts.map(part => {
    // Handle hyphenated words like T-shirt
    if (part.includes('-') && !RICH_DICTIONARY[part.toLowerCase()]) {
      return part.split('-').map(sub => generateSingleWordIpa(sub)).filter(Boolean).join('.');
    }
    return generateSingleWordIpa(part);
  }).filter(Boolean);
  return `/${ipas.join(' ')}/`;
}

// 5. Damerau-Levenshtein Distance (supports adjacent letter transpositions like 'peopel' -> 'people')
function getDamerauLevenshtein(a, b) {
  const s1 = a.toLowerCase();
  const s2 = b.toLowerCase();
  const m = s1.length;
  const n = s2.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = s1[i - 1] === s2[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,      // deletion
        dp[i][j - 1] + 1,      // insertion
        dp[i - 1][j - 1] + cost // substitution
      );
      if (i > 1 && j > 1 && s1[i - 1] === s2[j - 2] && s1[i - 2] === s2[j - 1]) {
        dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + 1); // transposition
      }
    }
  }
  return dp[m][n];
}

// Rough phonetic skeleton to prioritize sound-alike typo corrections (e.g. 'elefant' -> 'elephant', 'scool' -> 'school')
function phoneticSkeleton(word) {
  return word.toLowerCase()
    .replace(/ph/g, 'f')
    .replace(/sh/g, 'S')
    .replace(/ch|tch/g, 'C')
    .replace(/ck|qu|c(?=[aou])/g, 'k')
    .replace(/c(?=[eiy])/g, 's')
    .replace(/gh/g, '')
    .replace(/^kn/, 'n')
    .replace(/^wr/, 'r')
    .replace(/ee|ea|ie/g, 'i')
    .replace(/oo/g, 'u')
    .replace(/([a-z])\1+/g, '$1');
}

// Online Free Dictionary API Cache (fast optional lookup for rare English words)
const onlineDictCache = new Map();

async function fetchFreeDictionaryApi(lowerWord) {
  if (onlineDictCache.has(lowerWord)) return onlineDictCache.get(lowerWord);
  if (typeof fetch !== 'function' || lowerWord.includes(' ')) return null;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 1600);
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(lowerWord)}`, {
      signal: controller.signal
    });
    clearTimeout(timer);
    if (!res.ok) {
      onlineDictCache.set(lowerWord, null);
      return null;
    }
    const json = await res.json();
    if (!Array.isArray(json) || json.length === 0) {
      onlineDictCache.set(lowerWord, null);
      return null;
    }
    const entry = json[0];
    let ipa = entry.phonetic || '';
    if (!ipa && Array.isArray(entry.phonetics)) {
      const found = entry.phonetics.find(p => p && p.text && p.text.trim());
      if (found) ipa = found.text.trim();
    }
    let example = '';
    if (Array.isArray(entry.meanings)) {
      for (const m of entry.meanings) {
        const defWithEx = (m.definitions || []).find(d => d && d.example);
        if (defWithEx) {
          example = defWithEx.example;
          break;
        }
      }
    }
    const result = {
      ipa: ipa || generateEnglishIpa(lowerWord),
      example
    };
    onlineDictCache.set(lowerWord, result);
    return result;
  } catch (err) {
    clearTimeout(timer);
    return null;
  }
}

function buildDefaultExample(word) {
  const lower = word.toLowerCase().trim();
  if (lower.split(/\s+/).length >= 3) return word;
  const uncountable = new Set(['water', 'milk', 'rice', 'bread', 'soup', 'tea', 'coffee', 'juice', 'meat', 'beef', 'pork', 'cheese', 'butter', 'honey', 'sugar', 'salt', 'rain', 'snow', 'wind', 'grass', 'sand', 'ice', 'music', 'homework', 'money', 'people', 'clothes', 'trousers', 'pants', 'jeans', 'shorts', 'shoes', 'socks', 'glasses', 'scissors']);
  if (uncountable.has(lower) || lower.endsWith('s')) {
    return `I can see ${lower}.`;
  }
  const article = /^[aeiou]/.test(lower) ? 'an' : 'a';
  return `This is ${article} ${lower}.`;
}

function capitalizeDisplay(word) {
  if (!word) return '';
  return word.charAt(0).toUpperCase() + word.slice(1);
}

// 6. Main Word Analyzer (used by server.js /api/ai/check-word)
async function analyzeEnglishWord(rawWord, dbWords = [], options = {}) {
  const word = String(rawWord || '').trim().replace(/\s+/g, ' ');
  const lower = word.toLowerCase();

  // Check valid English characters first
  const isValidChars = /^[a-zA-Z\s\-']+$/.test(word);
  if (!isValidChars) {
    const cleaned = word.replace(/[^a-zA-Z\s\-']/g, '').trim();
    return {
      isCorrect: false,
      word,
      correctedWord: cleaned || word,
      phonetic: cleaned ? generateEnglishIpa(cleaned) : '',
      meaningVi: '',
      example: '',
      emoji: '⭐',
      message: 'Từ chứa ký tự không hợp lệ trong bảng chữ cái tiếng Anh!'
    };
  }

  // Step 1: Exact match in Database words (words + unit_words + part_words)
  const exactDb = dbWords.find(w => String(w.word_en || '').trim().toLowerCase() === lower);
  if (exactDb) {
    const dictFallback = resolveInflectedWord(lower);
    return {
      isCorrect: true,
      word: word,
      correctedWord: word,
      phonetic: exactDb.phonetic || dictFallback?.ipa || generateEnglishIpa(word),
      meaningVi: exactDb.word_vi || dictFallback?.vi || '',
      example: exactDb.example || dictFallback?.example || buildDefaultExample(word),
      emoji: exactDb.emoji || dictFallback?.emoji || '⭐',
      message: 'Từ vựng chuẩn xác có trong từ điển hệ thống!'
    };
  }

  // Step 2: Exact or inflected match in Built-in Rich + Compact English Dictionary
  const localMatch = resolveInflectedWord(lower);
  if (localMatch) {
    return {
      isCorrect: true,
      word: word,
      correctedWord: word,
      phonetic: localMatch.ipa || generateEnglishIpa(word),
      meaningVi: localMatch.vi || '',
      example: localMatch.example || buildDefaultExample(word),
      emoji: localMatch.emoji || '⭐',
      message: 'Chính tả tiếng Anh chuẩn xác! Đã tra cứu phiên âm IPA chuẩn.'
    };
  }

  // Step 3: Multi-word phrase / hyphenated compound where every token is a valid English word!
  const tokens = lower.split(/[\s\-]+/).filter(Boolean);
  if (tokens.length > 1) {
    const resolvedTokens = tokens.map(t => {
      const dbT = dbWords.find(w => String(w.word_en || '').trim().toLowerCase() === t);
      if (dbT) return { ok: true, ipa: stripSlashes(dbT.phonetic || generateSingleWordIpa(t)) };
      const locT = resolveInflectedWord(t);
      if (locT) return { ok: true, ipa: stripSlashes(locT.ipa) };
      return { ok: false, ipa: generateSingleWordIpa(t) };
    });
    if (resolvedTokens.every(t => t.ok)) {
      const joiner = lower.includes('-') && !lower.includes(' ') ? '.' : ' ';
      return {
        isCorrect: true,
        word: word,
        correctedWord: word,
        phonetic: `/${resolvedTokens.map(t => t.ipa).join(joiner)}/`,
        meaningVi: '',
        example: buildDefaultExample(word),
        emoji: '⭐',
        message: 'Cụm từ tiếng Anh đúng chính tả! Đã tạo phiên âm IPA chuẩn.'
      };
    }
  }

  // Step 4: Optional Free Dictionary API check (confirms rare/advanced English words & gets exact IPA)
  if (!options.offlineOnly) {
    const onlineHit = await fetchFreeDictionaryApi(lower);
    if (onlineHit) {
      return {
        isCorrect: true,
        word: word,
        correctedWord: word,
        phonetic: onlineHit.ipa || generateEnglishIpa(word),
        meaningVi: '',
        example: onlineHit.example || buildDefaultExample(word),
        emoji: '⭐',
        message: 'Từ tiếng Anh chính xác! Đã lấy phiên âm IPA từ từ điển quốc tế.'
      };
    }
  }

  // Step 5: Input is NOT recognized as an existing English word -> Run smart Spellcheck!
  // Build unified candidate pool from DB + RICH_DICTIONARY + COMPACT_IPA
  const candidateMap = new Map();
  for (const [k, v] of Object.entries(COMPACT_IPA)) {
    candidateMap.set(k, { word_en: capitalizeDisplay(k), phonetic: v, word_vi: '', emoji: '⭐', example: buildDefaultExample(k), priority: 1 });
  }
  for (const [k, v] of Object.entries(RICH_DICTIONARY)) {
    candidateMap.set(k, { word_en: capitalizeDisplay(k), phonetic: v.ipa, word_vi: v.vi, emoji: v.emoji, example: v.ex, priority: 2 });
  }
  for (const dbW of dbWords) {
    const k = String(dbW.word_en || '').trim().toLowerCase();
    if (k && !candidateMap.has(k)) {
      candidateMap.set(k, {
        word_en: dbW.word_en,
        phonetic: dbW.phonetic || generateEnglishIpa(dbW.word_en),
        word_vi: dbW.word_vi || '',
        emoji: dbW.emoji || '⭐',
        example: dbW.example || buildDefaultExample(dbW.word_en),
        priority: 3
      });
    } else if (k && candidateMap.has(k)) {
      const existing = candidateMap.get(k);
      candidateMap.set(k, {
        ...existing,
        word_en: dbW.word_en || existing.word_en,
        phonetic: dbW.phonetic || existing.phonetic,
        word_vi: dbW.word_vi || existing.word_vi,
        emoji: dbW.emoji || existing.emoji,
        example: dbW.example || existing.example,
        priority: 3
      });
    }
  }

  const inputSkeleton = phoneticSkeleton(lower);
  const maxAllowedDist = lower.length <= 3 ? 1 : (lower.length <= 5 ? 1 : 2);

  let bestCandidate = null;
  let bestScore = Infinity;

  for (const [candLower, meta] of candidateMap.entries()) {
    if (Math.abs(candLower.length - lower.length) > maxAllowedDist) continue;
    const dist = getDamerauLevenshtein(lower, candLower);
    // Allow distance 2 for 4-5 letter words ONLY if phonetic skeleton is identical or distance 1 (e.g. 'scool' -> 'school', 'aple' -> 'apple')
    const skelDist = getDamerauLevenshtein(inputSkeleton, phoneticSkeleton(candLower));
    const withinThreshold = dist <= maxAllowedDist || (lower.length >= 4 && dist === 2 && skelDist <= 1);
    if (!withinThreshold) continue;

    // Score lower = better match
    let score = dist * 10 + skelDist * 3;
    if (candLower[0] === lower[0]) score -= 2.5; // same starting letter bonus
    if (candLower[candLower.length - 1] === lower[lower.length - 1]) score -= 1.0;
    score -= (meta.priority || 1) * 0.3;

    if (score < bestScore) {
      bestScore = score;
      bestCandidate = meta;
    }
  }

  if (bestCandidate && lower.length >= 3) {
    return {
      isCorrect: false,
      word: word,
      correctedWord: bestCandidate.word_en,
      phonetic: bestCandidate.phonetic,
      rawPhonetic: generateEnglishIpa(word),
      meaningVi: bestCandidate.word_vi || '',
      example: bestCandidate.example || '',
      emoji: bestCandidate.emoji || '⭐',
      message: `Có thể bạn viết sai chính tả! Gợi ý từ đúng: "${bestCandidate.word_en}"`
    };
  }

  // Step 6: Unknown rare proper noun / coined English word -> generate IPA for the exact input word without replacing it!
  return {
    isCorrect: true,
    word: word,
    correctedWord: word,
    phonetic: generateEnglishIpa(word),
    meaningVi: '',
    example: buildDefaultExample(word),
    emoji: '⭐',
    message: 'Từ tiếng Anh hợp lệ! Đã tự động tạo ký hiệu phiên âm IPA.'
  };
}

function isKnownValidEnglishWord(rawWord, dbWords = []) {
  const lower = String(rawWord || '').trim().toLowerCase();
  if (!lower) return false;
  if (dbWords.some(w => String(w.word_en || '').trim().toLowerCase() === lower)) return true;
  if (resolveInflectedWord(lower)) return true;
  const tokens = lower.split(/[\s\-]+/).filter(Boolean);
  if (tokens.length > 1 && tokens.every(t => resolveInflectedWord(t))) return true;
  return false;
}

module.exports = {
  RICH_DICTIONARY,
  COMPACT_IPA,
  generateEnglishIpa,
  getDamerauLevenshtein,
  analyzeEnglishWord,
  isKnownValidEnglishWord,
  buildDefaultExample
};
