// Όλο το περιεχόμενο των Luben Awards: κατηγορίες, υποψήφιοι, εικόνες. Η κατάσταση (κλειδωμένη, ανοιχτή, έκλεισε) έρχεται από τον server.
// ΜΗΝ αλλάξει η σειρά των υποψηφίων αφού ξεκινήσει ψηφοφορία: η θέση τους (0, 1, 2...) είναι το id της ψήφου.
// title: κάθε στοιχείο είναι μία γραμμή. tone: βασικό χρώμα, hi: χρώμα για ό,τι επιλέγεται ή πατιέται (κάθε ζευγάρι μία φορά). shape: worm flower jack ribbon web hook
// img: διαφανές cutout στο img/nom (webp, 4:5, κομμένο στο κάτω μέρος).
const c = (name, img) => ({ name, img: img && `${window.__awards?.base || ''}img/nom/${img}.webp` });
// o: αντικείμενο που φαίνεται ολόκληρο, χωρίς να κόβεται στα πλάγια (κομμένο σύρριζα, χωρίς κενό γύρω)
const o = (name, img) => ({ ...c(name, img), whole: true });
// flip: το δεύτερο όνομα είναι ο αριστερός στη φωτογραφία, οπότε τα ταμπελάκια μπαίνουν ανάποδα
// cover: φωτογραφία που γεμίζει το κάδρο (θέση εστίασης). face: πού είναι το πρόσωπο. pop: χρώματα σε πλήρη ένταση
// Το «Όλες» δείχνει στημένο κολλάζ από το img/hub/<slug>.webp
// s: ολόκληρη φωτογραφία σε κάθετη λωρίδα. Δύο αρχεία: 9:16 και -tall 1:4 για στενές λωρίδες. y, yt: πού βρίσκεται η ταμπέλα σε ύψος (%), για να μην κόβεται ποτέ.
const s = (name, img, y, yt) => ({ ...c(name, 's-' + img), tall: `${window.__awards?.base || ''}img/nom/s-${img}-tall.webp`, y, yt });
// look: 'strips' ολόκληρες φωτογραφίες σε λωρίδες, 'cake' τούρτες ολόκληρες. Χωρίς look: cutouts.
// ΠΡΟΓΡΑΜΜΑ (ώρα Ελλάδας): μία νέα κατηγορία κάθε μέρα στις 10:00 από Δευτέρα 21/12/2026, με τη σειρά της λίστας.
// Όλες μένουν ανοιχτές ως και τη Δευτέρα 4/1/2027 και κλειδώνουν μαζί μόλις μπει η Τρίτη 5/1, στις 00:00. Ο server το διαβάζει από τη βάση, εδώ είναι για αναφορά και για τον δοκιμαστικό server.
const FIRST_OPENS = Date.parse('2026-12-21T10:00:00+02:00'), ALL_CLOSE = '2027-01-05T00:00:00+02:00', DAY = 864e5;
const iso = t => new Date(t + 2 * 36e5).toISOString().slice(0, 19) + '+02:00';
const SCHEDULE = Array.from({ length: 10 }, (_, i) => ({ opens: iso(FIRST_OPENS + i * DAY), closes: ALL_CLOSE }));
export const CATEGORIES = [
  { slug: 'protoemfanizomenos', title: ['Πρωτοεμφανιζόμενος', 'της χρονιάς'], tone: 'green', hi: 'pink', shape: 'worm',
    nominees: [o('Λαγοκέφαλος', 'lagokefalos'), c('Καποδίστριας', 'kapodistrias'), o('GTA 6', 'gta6')] },
  { slug: 'comeback', title: ['Comeback', 'της χρονιάς'], tone: 'pink', hi: 'green', shape: 'web',
    nominees: [c('Αλέξης Τσίπρας', 'tsipras'), c('Ζέλικο Ομπράντοβιτς', 'zeliko'), c('Τάσος Ποτσέπης', 'potsepis')] },
  { slug: 'apolysi', title: ['Απόλυση', 'της χρονιάς'], tone: 'orange', hi: 'lilac', shape: 'jack',
    nominees: [c('Κίμπερλι Γκίλφοϊλ', 'gkilfoil'), c('Εργκίν Αταμάν', 'ataman'), c('Σταμάτης Ζαχαρός', 'zaxaros'), c('Τζένσεν Χουάνγκ', 'nvidia')] },
  { slug: 'exo-pame-kala', title: ['Έξω πάμε καλά', 'της χρονιάς'], tone: 'lilac', hi: 'orange', shape: 'flower',
    nominees: [o('Εθνική Πόκεμον', 'pokemon'), c('Κρουασανερί της Τούνη', 'touni'), c('Οδύσσεια του Νόλαν', 'odysseia'), { ...c('Πρωτοψάλτη GTA', 'protopsalti'), pop: true }] },
  { slug: 'scam', title: ['Scam', 'της χρονιάς'], tone: 'red', hi: 'peach', shape: 'hook',
    nominees: [o('Πλασμαφαίρεση', 'plasmaferesi'), c('Μαρία Καρυστιανού', 'karistianou'), c('Προβλέψεις Μελάγιες', 'melagies')] },
  { slug: 'skandalo', title: ['Σκάνδαλο', 'της χρονιάς'], tone: 'peach', hi: 'pink', shape: 'ribbon', look: 'strips',
    nominees: [s('Pizza Fan', 'pizza', 32, 33), s('Basketgate', 'basket', 35, 32), s('Χωριάτικο', 'xwriatiko', 26, 35), s('Σπιτάκια ανακύκλωσης', 'spitakia', 30, 35)] },
  { slug: 'onoma-gen-alpha', title: ['Όνομα Gen Alpha', 'της χρονιάς'], tone: 'green', hi: 'orange', shape: 'flower', look: 'cake',
    nominees: [c('Φαιδώργιος', 'faidorgios'), c('Μηνάγγελος', 'minaggelos'), c('Ιφινόη', 'ifinoi'), c('Αμφιλόχιος', 'amfilochios')] },
  { slug: 'first-dates', title: ['Ζευγάρι First Dates', 'της χρονιάς'], tone: 'pink', hi: 'lilac', shape: 'ribbon', look: 'couples depth',
    nominees: [c('Ξαναμμένη Ευβοιώτισσα – Σαλονικιός', 'euvoiwtissa'), c('Βαρόνος της νύχτας – J-Lo των Ιωαννίνων', 'varonos'), c('Άρρωστος μαλλάκιας – Πατρινιά', 'arrostos-malakias'), c('Αυτοαποκαλούμενος τράπερ – Αθώα Βεροιώτισσα', 'traper')] },
  { slug: 'beef', title: ['Beef', 'της χρονιάς'], tone: 'red', hi: 'lilac', shape: 'jack', look: 'couples',
    nominees: [{ ...c('Μπαρτζώκας – Ντόρσεϊ', 'bartzokas-dorsey'), flip: true }, c('Στραβελάκης – Παπακωστοπούλου', 'stravelakis-papakostopoulou'), { ...c('Βίσση – Καρβέλας', 'visi-karvelas'), flip: true }, { ...c('Παϊτέρης – Λατινοπούλου', 'paiteris-latinopoulou'), flip: true }] },
  { slug: 'happy-traveller', title: ['Happy Traveller', 'της χρονιάς'], tone: 'lilac', hi: 'green', shape: 'worm',
    nominees: [{ ...c('Αργυρός', 'argyros'), cover: '50% 72%', face: [.4, .44, .28, .24] }, c('Nigel Hayes-Davis', 'nigel-hayes-davis')] },
].map((k, i) => ({ ...k, no: i + 1, ...SCHEDULE[i], nominees: k.nominees.map((n, j) => ({ ...n, id: j })) }));

export const TONES = {
  green: '#1FC829', pink: '#FE0098', orange: '#FF4100', lilac: '#A380DE', red: '#FE0000', peach: '#F59077',
};
