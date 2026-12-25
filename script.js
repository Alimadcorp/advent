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
  image.src = gift.picture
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
notebook.on("child_added", function (snapshot) {
    showGift(snapshot.val());
});