const canvas = document.querySelector('canvas'),
	toolBtns = document.querySelectorAll('.tool'),
	fillColor = document.querySelector('#fill-color'),
	sizeSlider = document.querySelector('#size-slider'),
	colorBtns = document.querySelectorAll('.colors .option'),
	colorPicker = document.querySelector('#color-picker'),
	clearCanvas = document.querySelector('.clear-canvas'),
	saveImg = document.querySelector('.save-img'),
	menuBtn = document.querySelector('#menu-btn'),
	closeBtn = document.querySelector('#close-btn'),
	toolsBoard = document.querySelector('#tools-board'),
	overlay = document.querySelector('#overlay')

const ctx = canvas.getContext('2d', { willReadFrequently: true })

// Boshlang'ich qiymatlar
let prevMouseX,
	prevMouseY,
	snapshot,
	isDrawing = false,
	selectedTool = 'brush',
	brushWidth = 5,
	selectedColor = '#000'

// Canvas fonini oq rangga bo'yash (rasm saqlanganda foni shaffof bo'lib qolmasligi uchun)
const setCanvasBackground = () => {
	ctx.fillStyle = '#fff'
	ctx.fillRect(0, 0, canvas.width, canvas.height)
	ctx.fillStyle = selectedColor
}

// Canvas o'lchamini moslash va chizilgan rasmni saqlab qolish
const resizeCanvas = () => {
	let tempCanvas = null
	if (canvas.width > 0 && canvas.height > 0) {
		tempCanvas = document.createElement('canvas')
		tempCanvas.width = canvas.width
		tempCanvas.height = canvas.height
		tempCanvas.getContext('2d').drawImage(canvas, 0, 0)
	}

	canvas.width = canvas.offsetWidth
	canvas.height = canvas.offsetHeight
	setCanvasBackground()

	if (tempCanvas) {
		ctx.drawImage(tempCanvas, 0, 0)
	}
}

window.addEventListener('load', resizeCanvas)
window.addEventListener('resize', resizeCanvas)

// Sichqoncha yoki barmoq koordinatasini aniq olish
const getCoordinates = (e) => {
	const rect = canvas.getBoundingClientRect()
	return {
		x: e.clientX - rect.left,
		y: e.clientY - rect.top,
	}
}

// To'rtburchak chizish
const drawRect = (x, y) => {
	if (!fillColor.checked) {
		ctx.strokeRect(x, y, prevMouseX - x, prevMouseY - y)
	} else {
		ctx.fillRect(x, y, prevMouseX - x, prevMouseY - y)
	}
}

// Doira chizish
const drawCircle = (x, y) => {
	ctx.beginPath()
	const radius = Math.sqrt(Math.pow(prevMouseX - x, 2) + Math.pow(prevMouseY - y, 2))
	ctx.arc(prevMouseX, prevMouseY, radius, 0, 2 * Math.PI)
	fillColor.checked ? ctx.fill() : ctx.stroke()
}

// Uchburchak chizish
const drawTriangle = (x, y) => {
	ctx.beginPath()
	ctx.moveTo(prevMouseX, prevMouseY)
	ctx.lineTo(x, y)
	ctx.lineTo(prevMouseX * 2 - x, y)
	ctx.closePath()
	fillColor.checked ? ctx.fill() : ctx.stroke()
}

// Chizishni boshlash
const startDraw = (e) => {
	// Faqat chap tugma yoki sensor (touch) bosilganda ishlasin
	if (e.pointerType === 'mouse' && e.button !== 0) return

	const { x, y } = getCoordinates(e)
	isDrawing = true
	prevMouseX = x
	prevMouseY = y

	ctx.beginPath()
	ctx.lineWidth = brushWidth
	ctx.lineCap = 'round'
	ctx.lineJoin = 'round'
	ctx.strokeStyle = selectedColor
	ctx.fillStyle = selectedColor

	// Shakllarni cho'zishda oldingi chizmalar o'chib ketmasligi uchun nusxa olish
	snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height)

	if (selectedTool === 'brush' || selectedTool === 'eraser') {
		ctx.strokeStyle = selectedTool === 'eraser' ? '#fff' : selectedColor
		ctx.moveTo(x, y)
		ctx.lineTo(x, y)
		ctx.stroke()
	}

	canvas.setPointerCapture(e.pointerId)
}

// Chizish jarayoni
const drawing = (e) => {
	if (!isDrawing) return

	const { x, y } = getCoordinates(e)
	ctx.putImageData(snapshot, 0, 0)

	if (selectedTool === 'brush' || selectedTool === 'eraser') {
		ctx.strokeStyle = selectedTool === 'eraser' ? '#fff' : selectedColor
		ctx.lineTo(x, y)
		ctx.stroke()
	} else if (selectedTool === 'rectangle') {
		drawRect(x, y)
	} else if (selectedTool === 'circle') {
		drawCircle(x, y)
	} else if (selectedTool === 'triangle') {
		drawTriangle(x, y)
	}
}

// Chizishni to'xtatish
const stopDraw = (e) => {
	if (!isDrawing) return
	isDrawing = false
	if (canvas.hasPointerCapture(e.pointerId)) {
		canvas.releasePointerCapture(e.pointerId)
	}
}

// Asboblarni tanlash (Brush, O'chirg'ich, Shakllar)
toolBtns.forEach((btn) => {
	btn.addEventListener('click', () => {
		document.querySelector('.options .active')?.classList.remove('active')
		btn.classList.add('active')
		selectedTool = btn.id
	})
})

// Qalinlikni o'zgartirish
sizeSlider.addEventListener('input', () => {
	brushWidth = sizeSlider.value
})

// Tayyor ranglarni tanlash
colorBtns.forEach((btn) => {
	btn.addEventListener('click', () => {
		document.querySelector('.colors .selected')?.classList.remove('selected')
		btn.classList.add('selected')
		selectedColor = window.getComputedStyle(btn).getPropertyValue('background-color')
	})
})

// Rang tanlagich (Color picker)
colorPicker.addEventListener('input', () => {
	colorPicker.parentElement.style.background = colorPicker.value
	colorPicker.parentElement.click()
})

// Canvasni tozalash
clearCanvas.addEventListener('click', () => {
	ctx.clearRect(0, 0, canvas.width, canvas.height)
	setCanvasBackground()
	closeMobileMenu()
})

// Rasmni PNG formatida saqlash
saveImg.addEventListener('click', () => {
	const link = document.createElement('a')
	link.download = `sarvarbek-paint-${Date.now()}.png`
	link.href = canvas.toDataURL('image/png')
	link.click()
	closeMobileMenu()
})

// Mobil Hamburger Menyu boshqaruvi
const openMobileMenu = () => {
	toolsBoard.classList.add('active')
	overlay.classList.add('active')
}

const closeMobileMenu = () => {
	toolsBoard.classList.remove('active')
	overlay.classList.remove('active')
}

menuBtn.addEventListener('click', openMobileMenu)
closeBtn.addEventListener('click', closeMobileMenu)
overlay.addEventListener('click', closeMobileMenu)

// Pointer hodisalari (Desktop va Telefon uchun yagona tizim)
canvas.addEventListener('pointerdown', startDraw)
canvas.addEventListener('pointermove', drawing)
canvas.addEventListener('pointerup', stopDraw)
canvas.addEventListener('pointercancel', stopDraw)