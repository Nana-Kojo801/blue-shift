/** Shift 5: Keys to the Kingdom. Cryptography, PKI and data protection. */
import type { Mission } from '$lib/mission/types'

const m: Mission[] = [
  {
    id: '5.1', shift: 5, title: 'Grinder', type: 'CRYPTO', pace: 'build', view: ['A', 'D'], objectives: ['1.4', '2.4'], place: 'lab', bg: 'lab',
    brief: [
      { who: 'ines', text: 'An old password table leaked in a test. Let\'s see how long it lasts.' },
      { who: 'adaeze', expr: 'stern', text: 'Then we make it last forever.' },
    ],
    stages: [
      {
        kind: 'calc', formula: 'entropy', app: 'keyring', prompt: 'Drag length and character pool. Watch the cracking time.',
        sliders: [
          { id: 'len', label: 'Password length', min: 6, max: 24, step: 1, value: 8, fmt: 'num' },
          { id: 'pool', label: 'Character pool (26 = lowercase, 94 = all)', min: 10, max: 94, step: 1, value: 26, fmt: 'num' },
        ],
        question: { text: 'Which change adds the most strength?', options: ['Making it much longer', 'Swapping a letter for a symbol', 'Changing it every month', 'Capitalising the first letter'], answer: 0, concept: 'entropy', why: 'Length multiplies the search space fastest.' },
      },
      {
        kind: 'quiz', app: 'keyring', prompt: 'The cracking rig chews the table.',
        questions: [
          { text: 'Two users with the same password have identical hashes. What is missing?', options: ['A unique salt per user', 'Encryption', 'A longer hash', 'Tokenization'], answer: 0, concept: 'salting', why: 'Salt makes each hash unique and defeats precomputed tables.' },
          { text: 'Which makes each guess deliberately slow?', options: ['Key stretching (bcrypt, PBKDF2)', 'Salting', 'Base64 encoding', 'Compression'], answer: 0, concept: 'key-stretching', why: 'Stretching repeats the hash thousands of times.' },
          { text: 'Change one letter of the input. What happens to the hash?', options: ['It changes completely', 'One character changes', 'Nothing', 'It gets longer'], answer: 0, concept: 'hashing', why: 'The avalanche effect.' },
          { text: 'Finding two different inputs with the same hash, faster than expected, uses which attack?', options: ['Birthday attack', 'Spraying', 'Replay', 'Downgrade'], answer: 0, concept: 'birthday', why: 'Collisions arrive sooner than intuition says.' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'amused', text: 'Salted and stretched. My rig is now a space heater.' }],
    debrief: [
      { concept: 'salting', icon: 'keyring', line: 'A unique salt makes every hash different.', lens: 'Defeats rainbow tables.' },
      { concept: 'key-stretching', icon: 'clock', line: 'Slow on purpose: cheap for one login, ruinous for millions of guesses.', lens: 'bcrypt, PBKDF2.' },
      { concept: 'hashing', icon: 'code', line: 'One-way, fixed length, avalanche on any change.', lens: 'Hashing gives integrity; it is not encryption.' },
    ],
  },
  {
    id: '5.2', shift: 5, title: 'Two Keys', type: 'CRYPTO', pace: 'calm', view: ['D'], objectives: ['1.4', '1.2'], place: 'desk', bg: 'desk',
    brief: [{ who: 'adaeze', text: 'Every payment instruction must be secret and provably from us.' }],
    stages: [
      {
        kind: 'order', app: 'keyring', prompt: 'Order the hybrid handshake.', concept: 'key-exchange',
        steps: [
          { id: '1', text: 'Client says hello and lists ciphers', icon: 'laptop' },
          { id: '2', text: 'Server sends its certificate (public key)', icon: 'cert' },
          { id: '3', text: 'Client checks the certificate chain', icon: 'check' },
          { id: '4', text: 'Both agree a shared session key', icon: 'keyring' },
          { id: '5', text: 'Bulk data flows under fast symmetric encryption', icon: 'lock' },
        ],
        why: 'Asymmetric crypto sets up the key; symmetric crypto does the heavy lifting.',
      },
      {
        kind: 'quiz', app: 'keyring', prompt: 'Keys and signatures.',
        questions: [
          { text: 'Grace signs a payment instruction. Which key does she use?', options: ['Her private key', 'Her public key', 'The bank\'s public key', 'A shared session key'], answer: 0, concept: 'digital-signature', why: 'Sign with your private key; anyone verifies with your public key.' },
          { text: 'Which property does her signature give?', options: ['Non-repudiation', 'Availability', 'Anonymity', 'Compression'], answer: 0, concept: 'non-repudiation', why: 'Only she holds the private key.' },
          { text: 'Why use AES, not RSA, for the bulk data?', options: ['Symmetric is much faster', 'RSA cannot encrypt', 'AES needs no key', 'AES is asymmetric'], answer: 0, concept: 'symmetric', why: 'Symmetric ciphers are fast for large data.' },
          { text: 'Doubling key length, generally:', options: ['Makes brute force far harder', 'Halves security', 'Has no effect', 'Removes the need for keys'], answer: 0, concept: 'key-length', why: 'Each extra bit doubles the search space.' },
        ],
      },
    ],
    win: [{ who: 'adaeze', expr: 'happy', text: 'Signed and sealed. Grace cannot deny it, nobody can read it.' }],
    debrief: [
      { concept: 'asymmetric', icon: 'keyring', line: 'Public key locks, private key opens. Or private signs, public verifies.', lens: 'RSA, ECC; slow, used for key exchange and signatures.' },
      { concept: 'symmetric', icon: 'lock', line: 'One shared key, fast.', lens: 'AES for bulk encryption.' },
      { concept: 'digital-signature', icon: 'cert', line: 'Hash, then sign with the private key.', lens: 'Integrity, authentication, non-repudiation.' },
    ],
  },
  {
    id: '5.3', shift: 5, title: 'Chain of Trust', type: 'CRYPTO', pace: 'calm', view: ['D'], objectives: ['1.4'], place: 'server', bg: 'server-room',
    brief: [{ who: 'kwame', expr: 'worried', text: 'Three sites show certificate warnings. Customers screenshot them.' }],
    stages: [
      {
        kind: 'spot', mode: 'doc', app: 'keyring', prompt: 'Flag what is broken in each chain.',
        doc: {
          title: 'Certificate rail', meta: 'pay · api · intranet',
          lines: [
            'pay.sikarail.example ← Intermediate CA 2 [[expired 3 days ago|exp]] ← Root CA ✓',
            'api.sikarail.example ← cert issued for [[www.sikarail.example only|san]] ← Root CA ✓',
            'intranet.sikarail.example ← [[issued by itself|self]], used by customers',
            'mail.sikarail.example ← Intermediate CA 2 [[valid until 2028|ok1]] ← Root CA ✓',
            'Root CA ← [[in the browser trust store|ok2]]',
          ],
        },
        targets: [
          { id: 'exp', label: 'Expired intermediate', bad: true, concept: 'cert-expiry', why: 'One expired link breaks the whole chain.' },
          { id: 'san', label: 'Name mismatch', bad: true, concept: 'san-cert', why: 'The certificate must list api in its SAN.' },
          { id: 'self', label: 'Self-signed in production', bad: true, concept: 'self-signed', why: 'Customers cannot trust a self-signed certificate.' },
          { id: 'ok1', label: 'Valid intermediate', bad: false, concept: 'ca', why: 'Fine.' },
          { id: 'ok2', label: 'Trusted root', bad: false, concept: 'root-of-trust', why: 'The root of trust.' },
        ],
      },
      {
        kind: 'order', app: 'keyring', prompt: 'Get a new certificate for api.', concept: 'csr',
        steps: [
          { id: '1', text: 'Generate a key pair on the server', icon: 'keyring' },
          { id: '2', text: 'Create a CSR with the names (SAN)', icon: 'file' },
          { id: '3', text: 'Send the CSR to the CA', icon: 'post' },
          { id: '4', text: 'CA validates and signs', icon: 'cert' },
          { id: '5', text: 'Install the cert with its intermediate', icon: 'server' },
        ],
        why: 'The private key never leaves the server; only the CSR goes to the CA.',
      },
      {
        kind: 'quiz', app: 'keyring', prompt: 'Revocation.',
        questions: [
          { text: 'A key is stolen. How do browsers learn the cert is revoked, in real time?', options: ['OCSP', 'CSR', 'Key escrow', 'A wildcard'], answer: 0, concept: 'ocsp', why: 'OCSP answers per-certificate status queries.' },
          { text: 'A periodically published list of revoked certificates is the:', options: ['CRL', 'CSR', 'SAN', 'HSM'], answer: 0, concept: 'crl', why: 'Certificate revocation list.' },
          { text: 'One certificate for every subdomain one level under sikarail.example:', options: ['Wildcard', 'Self-signed', 'Root', 'Code signing'], answer: 0, concept: 'wildcard-cert', why: '*.sikarail.example.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: 'Green padlocks everywhere.' }],
    debrief: [
      { concept: 'pki', icon: 'cert', line: 'Trust flows from root to intermediate to site. Every link must hold.', lens: 'Root of trust, intermediates, leaf certificates.' },
      { concept: 'csr', icon: 'file', line: 'Ask the CA with a CSR; keep the private key home.', lens: 'CSR holds the public key and names.' },
      { concept: 'ocsp', icon: 'check', line: 'OCSP: live status. CRL: published list.', lens: 'OCSP stapling lets the server attach the answer.' },
    ],
  },
  {
    id: '5.4', shift: 5, title: 'The Vault', type: 'CRYPTO', pace: 'build', view: ['D'], objectives: ['1.4'], place: 'server', bg: 'server-room',
    brief: [{ who: 'efua', text: 'Encryption is easy. Keeping keys is hard. Put each one somewhere safe.' }],
    stages: [
      {
        kind: 'sort', app: 'keyring', prompt: 'Where does each key live?',
        bins: [
          { id: 'tpm', label: 'TPM', icon: 'laptop', tone: 'cyan', sub: 'chip in the device' },
          { id: 'hsm', label: 'HSM', icon: 'server', tone: 'amber', sub: 'dedicated hardware' },
          { id: 'kms', label: 'KMS', icon: 'cloud', tone: 'jade', sub: 'managed service' },
          { id: 'enc', label: 'Secure enclave', icon: 'mobile', tone: 'coral', sub: 'isolated in the CPU' },
        ],
        items: [
          { id: 'a', text: 'Laptop disk-encryption key', bin: 'tpm', concept: 'tpm', why: 'TPM on the motherboard.' },
          { id: 'b', text: 'Our CA signing key', bin: 'hsm', concept: 'hsm', why: 'Tamper-resistant server hardware.' },
          { id: 'c', text: 'Keys for cloud storage buckets', bin: 'kms', concept: 'kms', why: 'Cloud key management service.' },
          { id: 'd', text: 'Agent phone fingerprint data', bin: 'enc', concept: 'secure-enclave', why: 'Isolated processor area.' },
          { id: 'e', text: 'Card PIN-block keys at the switch', bin: 'hsm', concept: 'hsm', why: 'Payment HSM.' },
          { id: 'f', text: 'Measured-boot values on a laptop', bin: 'tpm', concept: 'tpm', why: 'TPM stores boot measurements.' },
        ],
      },
      {
        kind: 'sort', app: 'keyring', prompt: 'A thief takes each item. Which encryption would stop them reading it?',
        bins: [
          { id: 'fde', label: 'Full-disk', icon: 'laptop', tone: 'cyan' },
          { id: 'db', label: 'Database / record', icon: 'database', tone: 'amber' },
          { id: 'file', label: 'File', icon: 'file', tone: 'jade' },
          { id: 'tr', label: 'Transport (TLS)', icon: 'flow', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Stolen laptop', bin: 'fde', concept: 'fde', why: 'Whole disk unreadable.' },
          { id: 'b', text: 'Copied database dump', bin: 'db', concept: 'data-at-rest', why: 'Encrypted columns stay unreadable.' },
          { id: 'c', text: 'Contract emailed to the wrong person', bin: 'file', concept: 'data-at-rest', why: 'The file itself is encrypted.' },
          { id: 'd', text: 'Sniffed Wi-Fi traffic', bin: 'tr', concept: 'data-in-transit', why: 'TLS protects data in motion.' },
        ],
      },
      {
        kind: 'quiz', app: 'keyring', prompt: 'One more.',
        questions: [{ text: 'The regulator requires that a trusted third party holds copies of keys for recovery. This is:', options: ['Key escrow', 'Key stretching', 'Key exchange', 'Tokenization'], answer: 0, concept: 'key-escrow', why: 'Escrow keeps keys in trusted custody.' }],
      },
    ],
    win: [{ who: 'efua', text: 'Right keys, right vaults. Sleep well, Kwame.' }],
    debrief: [
      { concept: 'tpm', icon: 'laptop', line: 'TPM: a chip in each device.', lens: 'Disk keys, boot measurements.', confused: 'HSM: dedicated, often network-attached, for servers and CAs.' },
      { concept: 'hsm', icon: 'server', line: 'HSM: tamper-resistant key hardware.', lens: 'CA keys, payment keys.' },
      { concept: 'key-escrow', icon: 'keyring', line: 'Someone trusted holds a copy for recovery.', lens: 'Escrow vs loss of access.' },
    ],
  },
  {
    id: '5.5', shift: 5, title: 'Label Everything', type: 'GRC', pace: 'frantic', view: ['D'], objectives: ['3.3', '1.4'], place: 'desk', bg: 'desk',
    brief: [{ who: 'grace', text: 'Auditors want every record labelled. Today.' }],
    stages: [
      {
        kind: 'sort', conveyor: true, timer: 7, app: 'ledger', prompt: 'Classify each record. Keys 1 to 4.',
        bins: [
          { id: 'pub', label: 'Public', icon: 'globe', tone: 'jade' },
          { id: 'sen', label: 'Sensitive', icon: 'eye', tone: 'cyan' },
          { id: 'con', label: 'Confidential', icon: 'lock', tone: 'amber' },
          { id: 'res', label: 'Restricted', icon: 'block', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Published fee schedule', bin: 'pub', concept: 'data-classification', why: 'Already public.' },
          { id: 'b', text: 'Staff phone list', bin: 'sen', concept: 'data-classification', why: 'Internal, mild harm if leaked.' },
          { id: 'c', text: 'Customer ID numbers', bin: 'con', concept: 'pii', why: 'Personal data.' },
          { id: 'd', text: 'Card encryption keys', bin: 'res', concept: 'data-classification', why: 'Highest impact if exposed.' },
          { id: 'e', text: 'Press release, approved', bin: 'pub', concept: 'data-classification', why: 'For publication.' },
          { id: 'f', text: 'Unreleased merger plan', bin: 'res', concept: 'data-classification', why: 'Severe harm if leaked.' },
          { id: 'g', text: 'Salary spreadsheet', bin: 'con', concept: 'data-classification', why: 'Confidential HR data.' },
          { id: 'h', text: 'Office floor plan', bin: 'sen', concept: 'data-classification', why: 'Useful to attackers; internal only.' },
        ],
      },
      {
        kind: 'sort', app: 'ledger', prompt: 'Card 4412 8810 2231 9921. What does each method leave visible?',
        bins: [
          { id: 'mask', label: 'Masking', icon: 'eye', tone: 'cyan' },
          { id: 'tok', label: 'Tokenization', icon: 'keyring', tone: 'amber' },
          { id: 'hash', label: 'Hashing', icon: 'code', tone: 'jade' },
          { id: 'obf', label: 'Steganography', icon: 'file', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: '**** **** **** 9921', bin: 'mask', concept: 'data-masking', why: 'Part hidden on display.' },
          { id: 'b', text: 'tok_7XQ2-91AB (vault maps it back)', bin: 'tok', concept: 'tokenization', why: 'Random stand-in, reversible only via the vault.' },
          { id: 'c', text: '9f86d0…a08 (cannot be reversed)', bin: 'hash', concept: 'hashing', why: 'One-way digest.' },
          { id: 'd', text: 'Hidden inside a logo image', bin: 'obf', concept: 'steganography', why: 'Concealed in other data.' },
        ],
      },
    ],
    win: [{ who: 'grace', text: 'Labelled and protected. The auditor smiled. Once.' }],
    debrief: [
      { concept: 'data-classification', icon: 'file', line: 'Label by harm if leaked, then protect to match.', lens: 'Public, sensitive, confidential, restricted, critical.' },
      { concept: 'tokenization', icon: 'keyring', line: 'A random stand-in; the real value stays in a vault.', lens: 'Tokens have no mathematical link to the data.', confused: 'Masking only hides part of it on screen.' },
      { concept: 'pii', icon: 'user', line: 'Anything that identifies a person.', lens: 'PII needs strong protection and legal care.' },
    ],
  },
  {
    id: '5.6', shift: 5, title: 'Downgrade', type: 'NET', pace: 'frantic', view: ['A', 'D'], objectives: ['2.4', '4.5'], place: 'branch', bg: 'branch',
    brief: [
      { who: 'ines', text: 'Branch Wi-Fi. I sit in the middle and ask nicely for old protocols.' },
      { who: 'kwame', expr: 'worried', text: 'And our server says yes?' },
    ],
    stages: [
      {
        kind: 'quiz', app: 'relay', prompt: 'Attacker seat.',
        questions: [
          { text: 'You strip the request so both sides fall back to an old protocol version. What is this?', options: ['Downgrade attack', 'Replay', 'Collision', 'Brute force'], answer: 0, concept: 'downgrade', why: 'Forcing weaker negotiated security.' },
          { text: 'What position lets you do it?', options: ['On-path between client and server', 'Inside the HSM', 'On the CA', 'Nowhere: it is impossible'], answer: 0, concept: 'on-path', why: 'You must sit in the traffic path.' },
        ],
      },
      {
        kind: 'toggles', app: 'relay', prompt: 'Defender seat: lock the server down, then rerun the attack.', target: { name: 'branch-api', icon: 'server' },
        toggles: [
          { id: 't13', label: 'TLS 1.3 and 1.2 only', icon: 'lock', on: false, should: true, concept: 'tls', probe: 'Version downgrade', why: 'No old versions to fall back to.' },
          { id: 'old', label: 'Allow TLS 1.0 for old tills', icon: 'warn', on: true, should: false, concept: 'downgrade', probe: 'Fallback to TLS 1.0', why: 'Old versions are the downgrade target.' },
          { id: 'hsts', label: 'HSTS header', icon: 'shield', on: false, should: true, concept: 'secure-protocols', probe: 'HTTPS stripping', why: 'Browsers refuse plain HTTP for the site.' },
          { id: 'weak', label: 'Weak ciphers enabled', icon: 'bug', on: true, should: false, concept: 'secure-protocols', probe: 'Weak cipher negotiation', why: 'Only strong cipher suites.' },
        ],
      },
    ],
    win: [{ who: 'ines', expr: 'amused', text: 'It said no. Politely, in TLS 1.3.' }],
    debrief: [
      { concept: 'downgrade', icon: 'warn', line: 'If old versions are allowed, attackers will ask for them.', lens: 'Disable legacy protocols and weak ciphers.' },
      { concept: 'tls', icon: 'lock', line: 'Modern TLS, strong ciphers, HSTS.', lens: 'Protects data in transit.' },
    ],
  },
  {
    id: '5.7', shift: 5, title: 'Where Data Lives', type: 'GRC', pace: 'calm', view: ['M'], objectives: ['3.3', '1.4'], place: 'meeting', bg: 'meeting',
    brief: [
      { who: 'nii', expr: 'happy', text: 'Two ideas. Cheapest cloud region wins. And blockchain for everything.' },
      { who: 'efua', text: 'Let us test both.' },
    ],
    stages: [
      {
        kind: 'choice', bg: 'meeting', prompt: 'Nii\'s pitch.', cast: ['nii', 'efua'],
        decisions: [
          {
            lead: [{ who: 'nii', text: 'Region West-3 abroad is 30% cheaper for customer data.' }],
            options: [
              { label: 'Keep it in-country; the law requires it', icon: 'map', score: 1, concept: 'data-sovereignty', effect: 'Compliant', reply: [{ who: 'nii', text: 'Fine. Cheap and illegal is expensive.' }] },
              { label: 'Move it; nobody checks', icon: 'cloud', score: 0, concept: 'data-sovereignty', effect: 'Regulator fine, later', reply: [{ who: 'efua', expr: 'stern', text: 'Data is subject to the law where it sits.' }] },
            ],
          },
          {
            lead: [{ who: 'nii', expr: 'happy', text: 'And customer records on a public blockchain? Tamper-proof!' }],
            options: [
              { label: 'No: a public ledger is readable by anyone and cannot erase', icon: 'block', score: 1, concept: 'open-ledger', effect: 'Privacy kept', reply: [{ who: 'efua', text: 'Tamper-evident, yes. Private, no. And we must delete on request.' }] },
              { label: 'Yes, ship it', icon: 'check', score: 0, concept: 'blockchain', effect: 'Every customer record public forever', reply: [{ who: 'efua', expr: 'stern', text: 'Forever, and public. That breaks the right to be forgotten.' }] },
            ],
          },
        ],
      },
      {
        kind: 'sort', app: 'ledger', prompt: 'Data states: where is it right now?',
        bins: [
          { id: 'rest', label: 'At rest', icon: 'database', tone: 'cyan' },
          { id: 'tran', label: 'In transit', icon: 'flow', tone: 'amber' },
          { id: 'use', label: 'In use', icon: 'gear', tone: 'coral' },
        ],
        items: [
          { id: 'a', text: 'Backups on tape', bin: 'rest', concept: 'data-at-rest', why: 'Stored.' },
          { id: 'b', text: 'Payment going to the bank', bin: 'tran', concept: 'data-in-transit', why: 'Moving across a network.' },
          { id: 'c', text: 'Balance in RAM being calculated', bin: 'use', concept: 'data-in-use', why: 'Being processed.' },
          { id: 'd', text: 'Database files on disk', bin: 'rest', concept: 'data-at-rest', why: 'Stored.' },
          { id: 'e', text: 'Email crossing the internet', bin: 'tran', concept: 'data-in-transit', why: 'Moving.' },
        ],
      },
    ],
    win: [{ who: 'nii', text: 'Okay, okay. In-country, no blockchain. For now.' }],
    debrief: [
      { concept: 'data-sovereignty', icon: 'map', line: 'Data follows the laws of where it is stored.', lens: 'Geographic restrictions shape cloud region choice.' },
      { concept: 'blockchain', icon: 'network', line: 'Tamper-evident chain of hashes, not a privacy tool.', lens: 'Open public ledger: anyone can read it.' },
      { concept: 'data-states', icon: 'database', line: 'At rest, in transit, in use: each needs its own protection.', lens: 'In use is the hardest to encrypt.' },
    ],
  },
  {
    id: '5.8', shift: 5, title: 'Expired', type: 'BOSS', pace: 'frantic', view: ['D'], objectives: ['1.4', '2.4', '4.9'], place: 'noc', bg: 'noc', boss: true,
    meter: { label: 'Payments succeeding', unit: 'pct', start: 100, perSec: 0.25, icon: 'cert' },
    brief: [
      { who: 'kwame', expr: 'panic', text: 'The payment API certificate expires at midnight. It is 23:41.' },
      { who: 'harmattan', text: 'In the confusion, who checks which certificate is real?' },
      { who: 'efua', expr: 'stern', text: 'Renew it. And watch for a fake.' },
    ],
    stages: [
      {
        kind: 'order', app: 'keyring', prompt: 'Renew before midnight.', concept: 'csr', timer: 90,
        steps: [
          { id: '1', text: 'Generate a new key pair', icon: 'keyring' },
          { id: '2', text: 'Submit the CSR', icon: 'file' },
          { id: '3', text: 'Install cert plus intermediate chain', icon: 'cert' },
          { id: '4', text: 'Enable OCSP stapling', icon: 'check' },
          { id: '5', text: 'Test from outside', icon: 'globe' },
        ],
      },
      {
        kind: 'spot', mode: 'doc', app: 'lantern', prompt: 'Branch traffic shows two certificates for api. Flag the forged one.',
        doc: {
          title: 'TLS sessions · branch 12', meta: 'subject · issuer · valid · fingerprint',
          lines: [
            '[[api.sikarail.example · Intermediate CA 3 · 2026–2027 · 7A:2C…|real]]',
            '[[api.sikarail.example · "SikaRail Security CA" (unknown) · issued 23:44 tonight · 11:F0…|fake]]',
            '[[mail.sikarail.example · Intermediate CA 2 · 2025–2028 · 3B:91…|mail]]',
          ],
        },
        targets: [
          { id: 'fake', label: 'Forged certificate', bad: true, concept: 'on-path', why: 'Unknown issuer, minted tonight: an on-path attacker\'s cert.' },
          { id: 'real', label: 'Our new certificate', bad: false, concept: 'pki', why: 'Trusted issuer, our fingerprint.' },
          { id: 'mail', label: 'Mail certificate', bad: false, concept: 'pki', why: 'Valid.' },
        ],
      },
      {
        kind: 'quiz', app: 'keyring', prompt: 'After midnight.',
        questions: [
          { text: 'How do you stop this expiry fire drill happening again?', options: ['Track expiry dates and automate renewal', 'Buy 10-year certificates', 'Use self-signed certs', 'Disable certificate checks'], answer: 0, concept: 'cert-expiry', why: 'Inventory and automate.' },
          { text: 'Branch clients accepted the forged cert. Which client setting would have refused it?', options: ['Validate the chain to a trusted root', 'Accept any certificate', 'Allow TLS 1.0', 'Turn off OCSP'], answer: 0, concept: 'root-of-trust', why: 'Unknown issuers fail chain validation.' },
        ],
      },
    ],
    win: [{ who: 'kwame', expr: 'relief', text: '23:58. Renewed. Fake caught. I need tea.' }],
    lose: [{ who: 'efua', expr: 'worried', text: 'Payments dropped and the fake ran too long. Again.' }],
    debrief: [
      { concept: 'cert-expiry', icon: 'clock', line: 'Expired certificates stop business as surely as attacks.', lens: 'Certificate inventory and automated renewal.' },
      { concept: 'on-path', icon: 'route', line: 'A forged cert is how on-path attackers read TLS.', lens: 'Chain validation and pinning stop it.' },
      { concept: 'ocsp', icon: 'check', line: 'Stapling sends revocation status with the handshake.', lens: 'OCSP stapling speeds up checks.' },
    ],
  },
]
export default m
