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
const CLOUD_NAME = 'doz6jlkww'
const UPLOAD_PRESET = 'default'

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
const photoInput = document.getElementById('photoInput')
const audioInput = document.getElementById('audioInput')
const submitButton = form.querySelector("button[type='submit']")

const readPhoto = document.getElementById('readPhoto')
const readAudio = document.getElementById('readAudio')

const canvas = document.getElementById('canvas')
const ctx = canvas.getContext('2d')
let audioCtx = null
let analyzer = null
let audioData = null
let animFrameId = null
let peaks = new Array(16).fill(0)

let tapX = 0
let tapY = 0
let giftCount = 0
let placing = false

function visualize () {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
    const source = audioCtx.createMediaElementSource(readAudio)
    analyzer = audioCtx.createAnalyser()
    analyzer.fftSize = 128
    source.connect(analyzer)
    analyzer.connect(audioCtx.destination)
    audioData = new Uint8Array(analyzer.frequencyBinCount)
  }
}

function draw () {
  analyzer.getByteFrequencyData(audioData)
  const t = 16
  const m = Math.floor(audioData.length / t)
  ctx.clearRect(0, 0, canvas.width, canvas.height)

  for (let i = 0; i < t; i++) {
    let acc = 0
    for (let j = 0; j < m; j++) acc += audioData[i * m + j]
    const avg = acc / m
    const height = Math.round(avg / 16)

    if (height >= peaks[i]) peaks[i] = height
    else peaks[i] = Math.max(0, peaks[i] - 0.15)
    const x = i * 4

    for (let y = 0; y < height; y++) {
      ctx.fillStyle = y > 12 ? '#ff4d4d' : y > 8 ? '#b10000' : '#39ff14'
      ctx.fillRect(x, canvas.height - 1 - y, 3, 1)
    }

    if (peaks[i] > 0) {
      ctx.fillStyle = '#000000'
      ctx.fillRect(x, canvas.height - 1 - Math.round(peaks[i]), 3, 1)
    }
  }
  animFrameId = requestAnimationFrame(draw)
}

readAudio.addEventListener('play', () => {
  visualize()
  if (audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
  if (!animFrameId) {
    draw()
  }
})

readAudio.addEventListener('pause', () => {
  cancelAnimationFrame(animFrameId)
  animFrameId = null
})

readAudio.addEventListener('ended', () => {
  cancelAnimationFrame(animFrameId)
  animFrameId = null
})

function showGift (gift) {
  const image = document.createElement('img')
  image.src = 'assets/' + gift.picture
  image.className = 'gift'
  image.style.left = gift.x + '%'
  image.style.top = gift.y + '%'

  image.addEventListener('click', function () {
    readGift.src = 'assets/' + gift.picture
    readMessage.textContent = gift.message
    readName.textContent = 'from ' + gift.name

    if (gift.photo) {
      readPhoto.src = gift.photo
      readPhoto.hidden = false
    } else {
      readPhoto.hidden = true
      readPhoto.removeAttribute('src')
    }

    peaks.fill(0)
    ctx.clearRect(0, 0, canvas.width, canvas.height)

    if (gift.audio) {
      readAudio.src = gift.audio
      readAudio.hidden = false
      canvas.style.display = 'block'
    } else {
      readAudio.pause()
      readAudio.removeAttribute('src')
      readAudio.load()
      readAudio.hidden = true
      canvas.style.display = 'none'
    }

    readBox.showModal()
  })

  tree.appendChild(image)

  giftCount = giftCount + 1
  count.textContent = 'gifts: ' + giftCount
  tree.children[0].style.filter = ''
}

function stopAudioAndClose () {
  readAudio.pause()
  readAudio.currentTime = 0
  cancelAnimationFrame(animFrameId)
  animFrameId = null
  readBox.close()
}

closeButton.addEventListener('click', stopAudioAndClose)

readBox.addEventListener('close', () => {
  readAudio.pause()
  cancelAnimationFrame(animFrameId)
  animFrameId = null
})

async function uploadToCloudinary (file) {
  const data = new FormData()
  data.append('file', file)
  data.append('upload_preset', UPLOAD_PRESET)

  const res = await fetch(
    'https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/auto/upload',
    { method: 'POST', body: data }
  )
  const json = await res.json()
  return json.secure_url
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

form.addEventListener('submit', async function (event) {
  event.preventDefault()
  const picture = form.querySelector("input[name='gift']:checked").value

  submitButton.disabled = true
  submitButton.textContent = 'uploading...'

  let photoUrl = ''
  let audioUrl = ''

  if (photoInput.files[0]) {
    photoUrl = await uploadToCloudinary(photoInput.files[0])
  }
  if (audioInput.files[0]) {
    audioUrl = await uploadToCloudinary(audioInput.files[0])
  }

  notebook.push({
    name: nameInput.value.trim(),
    message: messageInput.value.trim(),
    picture: picture,
    photo: photoUrl,
    audio: audioUrl,
    x: tapX,
    y: tapY
  })

  messageInput.value = ''
  photoInput.value = ''
  audioInput.value = ''
  submitButton.disabled = false
  submitButton.textContent = 'submit :>'
  writeBox.close()
})

formCancel.addEventListener('click', function () {
  writeBox.close()
})

closeButton.addEventListener('click', function () {
  readAudio.pause()
  readBox.close()
})
