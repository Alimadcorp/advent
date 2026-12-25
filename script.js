const firebaseConfig = {
  apiKey: 'AIzaSyDze7MX39V_fwec2JTFz7nylSyTTNzJxwU',
  authDomain: 'advent-812a1.firebaseapp.com',
  databaseURL: 'https://advent-812a1-default-rtdb.firebaseio.com',
  projectId: 'advent-812a1',
  storageBucket: 'advent-812a1.firebasestorage.app',
  messagingSenderId: '895695216612',
  appId: '1:895695216612:web:4c10ef6885f18453b331f1',
  measurementId: 'G-0Y5ENQ7GR6'
}

firebase.initializeApp(firebaseConfig)
const notebook = firebase.database().ref('gifts')

const tree = document.getElementById('tree')
const count = document.getElementById('count')
const hint = document.getElementById('hint')
const hangButton = document.getElementById('hangButton')
const cancelButton = document.getElementById('cancelButton')

const writeBox = document.getElementById('writeBox')
const form = document.getElementById('form')
const nameInput = document.getElementById('nameInput')
const messageInput = document.getElementById('messageInput')
const formCancel = document.getElementById('formCancel')

const readBox = document.getElementById('readBox')
const readGift = document.getElementById('readGift')
const readMessage = document.getElementById('readMessage')
const readName = document.getElementById('readName')
const closeButton = document.getElementById('closeButton')
let tapX = 0
let tapY = 0
let giftCount = 0
let placing = false

function showGift (gift) {
  const image = document.createElement('img')
  image.src = "assets/" + gift.picture
  image.className = 'gift'
  image.style.left = gift.x + '%'
  image.style.top = gift.y + '%'

  image.addEventListener('click', function () {
    readGift.src = gift.picture
    readMessage.textContent = gift.message
    readName.textContent = 'from ' + gift.name
    readBox.showModal()
  })

  tree.appendChild(image)

  giftCount = giftCount + 1
  count.textContent = 'gifts: ' + giftCount
}
notebook.on('child_added', function (snapshot) {
  showGift(snapshot.val())
})

hangButton.addEventListener('click', function () {
  placing = true
  tree.classList.add('placing')
  hint.hidden = false
  hangButton.hidden = true
  cancelButton.hidden = false
})

function stopPlacing () {
  placing = false
  tree.classList.remove('placing')
  hint.hidden = true
  hangButton.hidden = false
  cancelButton.hidden = true
}

cancelButton.addEventListener('click', stopPlacing)
tree.addEventListener('click', function (event) {
  if (!placing) return

  const box = tree.getBoundingClientRect()
  tapX = Math.round(((event.clientX - box.left) / box.width) * 100)
  tapY = Math.round(((event.clientY - box.top) / box.height) * 100)

  stopPlacing()
  writeBox.showModal()
})
form.addEventListener('submit', function (event) {
  event.preventDefault()
  const picture = form.querySelector("input[name='gift']:checked").value

  notebook.push({
    name: nameInput.value.trim(),
    message: messageInput.value.trim(),
    picture: picture,
    x: tapX,
    y: tapY
  })

  messageInput.value = ''
  writeBox.close()
})
formCancel.addEventListener('click', function () {
  writeBox.close()
})

closeButton.addEventListener('click', function () {
  readBox.close()
})
