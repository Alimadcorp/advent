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
const readinAudio = document.getElementById('readinAudio')
const playBtn = document.getElementById('playBtn')
const stopBtn = document.getElementById('stopBtn')
const timeLcd = document.getElementById('timeLcd')
const volSlider = document.getElementById('volSlider')
const seekBar = document.getElementById('seekBar')

const waveCanvas = document.getElementById('waveCanvas')
const wCtx = waveCanvas.getContext('2d')
const canvas = document.getElementById('canvas')
const ctx = canvas.getContext('2d')

let audioCtx = null
let analyzer = null
let waveAnalyzer = null
let audioData = null
let waveData = null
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

    waveAnalyzer = audioCtx.createAnalyser()
    waveAnalyzer.fftSize = 256
    waveData = new Uint8Array(waveAnalyzer.fftSize)

    analyzer = audioCtx.createAnalyser()
    analyzer.fftSize = 128
    audioData = new Uint8Array(analyzer.frequencyBinCount)

    source.connect(waveAnalyzer)
    source.connect(analyzer)
    analyzer.connect(audioCtx.destination)
  }
}

function draw () {
  waveAnalyzer.getByteTimeDomainData(waveData)
  let max = 0
  for (let i = 0; i < waveData.length; i++) {
    max = Math.max(max, Math.abs(waveData[i] - 128))
  }
  wCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height)
  wCtx.strokeStyle = max > 100 ? '#ff0000' : max > 60 ? '#ff7300' : '#0de03b'
  wCtx.lineWidth = 1.5
  wCtx.beginPath()
  const step = waveData.length / waveCanvas.width
  for (let x = 0; x < waveCanvas.width; x++) {
    const y = (waveData[Math.floor(x * step)] / 255) * waveCanvas.height
    if (x === 0) wCtx.moveTo(x, y)
    else wCtx.lineTo(x, y)
  }
  wCtx.stroke()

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
      ctx.fillStyle = y > 12 ? '#ff4d4d' : y > 8 ? '#ff9900' : '#2ec4a0'
      ctx.fillRect(x, canvas.height - 1 - y, 3, 1)
    }

    if (peaks[i] > 0) {
      ctx.fillStyle = '#ffffff'
      ctx.fillRect(x, canvas.height - 1 - Math.round(peaks[i]), 3, 1)
    }
  }
  animFrameId = requestAnimationFrame(draw)
}

playBtn.addEventListener('click', () => {
  visualize()
  if (audioCtx.state === 'suspended') audioCtx.resume()
  if (readAudio.paused) {
    readAudio.play()
    playBtn.innerHTML = '<span>❚❚</span>'
  } else {
    readAudio.pause()
    playBtn.innerHTML = '<span>▶</span>'
  }
})

stopBtn.addEventListener('click', () => {
  readAudio.pause()
  readAudio.currentTime = 0
  playBtn.innerHTML = '<span>▶</span>'
})

volSlider.addEventListener('input', e => {
  readAudio.volume = e.target.value
})

readAudio.addEventListener('timeupdate', () => {
  const s = readAudio.currentTime
  const m = Math.floor(s / 60)
  timeLcd.textContent = `${String(m).padStart(2, '0')}:${String(
    Math.floor(s % 60)
  ).padStart(2, '0')}`

  if (readAudio.duration) {
    const pct = (s / readAudio.duration) * 100
    seekBar.value = pct
    seekBar.style.setProperty('--p', pct + '%')
  }
})

seekBar.addEventListener('input', e => {
  const pct = e.target.value
  seekBar.style.setProperty('--p', pct + '%')
  if (readAudio.duration) {
    readAudio.currentTime = (pct / 100) * readAudio.duration
  }
})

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
  playBtn.innerHTML = '<span>▶</span>'
})

readAudio.addEventListener('ended', () => {
  cancelAnimationFrame(animFrameId)
  animFrameId = null
  playBtn.innerHTML = '<span>▶</span>'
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
    wCtx.clearRect(0, 0, waveCanvas.width, waveCanvas.height)
    timeLcd.textContent = '00:00'
    seekBar.value = 0
    seekBar.style.setProperty('--p', '0%')
    playBtn.innerHTML = '<span>▶</span>'

    if (gift.audio) {
      readAudio.src = gift.audio
      readAudio.volume = volSlider.value
      readinAudio.hidden = false
    } else {
      readAudio.pause()
      readAudio.removeAttribute('src')
      readAudio.load()
      readinAudio.hidden = true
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

function uploadToCloudinary (file, onProgress) {
  return new Promise((resolve, reject) => {
    const data = new FormData()
    data.append('file', file)
    data.append('upload_preset', UPLOAD_PRESET)

    const xhr = new XMLHttpRequest()
    xhr.open(
      'POST',
      'https://api.cloudinary.com/v1_1/' + CLOUD_NAME + '/auto/upload'
    )

    xhr.upload.onprogress = e => {
      if (e.lengthComputable && onProgress) {
        onProgress(e.loaded / e.total)
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(JSON.parse(xhr.responseText).secure_url)
      } else {
        reject(new Error('Upload failed'))
      }
    }
    xhr.onerror = () => reject(new Error('Network error'))
    xhr.send(data)
  })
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

  const photoFile = photoInput.files[0]
  const audioFile = audioInput.files[0]
  const totalFiles = (photoFile ? 1 : 0) + (audioFile ? 1 : 0)

  submitButton.disabled = true
  submitButton.classList.add('uploading')
  submitButton.style.setProperty('--p', '0%')

  const updateProgress = (done, frac) => {
    const pct = Math.round(((done + frac) / totalFiles) * 100)
    submitButton.style.setProperty('--p', pct + '%')
    submitButton.textContent = `uploading... ${pct}%`
  }

  let photoUrl = ''
  let audioUrl = ''
  let done = 0

  if (totalFiles > 0) {
    submitButton.textContent = 'uploading... 0%'
    if (photoFile) {
      photoUrl = await uploadToCloudinary(photoFile, f =>
        updateProgress(done, f)
      )
      done++
    }
    if (audioFile) {
      audioUrl = await uploadToCloudinary(audioFile, f =>
        updateProgress(done, f)
      )
      done++
    }
  } else {
    submitButton.style.setProperty('--p', '100%')
    submitButton.textContent = 'uploading...'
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
  submitButton.classList.remove('uploading')
  submitButton.style.removeProperty('--p')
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
