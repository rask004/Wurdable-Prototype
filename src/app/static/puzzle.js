// how to pass information from Python JinJa to js script

const SELECTOR_PUZZLE_LETTER = ".puzzle-row.active>.puzzle-letter"
const SELECTOR_BUTTON_LETTER = ".keyboard .letter-button"
const CLASS_ACTIVE = "active"
const CLASS_MATCH = "matching"
const CLASS_PRESENT = "present"
const CLASS_ABSENT = "absent"
const puzzle = document.querySelector("#puzzle")
const statusHolder = document.querySelector("#status")
const keyboard = document.querySelector(".keyboard")
let currentRow = 0
let currentLetter = 0
const answerWord = puzzle.dataset.word.toUpperCase().replace(/\s/g, "")
const absentLetters = []
const keyboardListeners = {}
const isAlphabetic = (Array.from(document.querySelectorAll(SELECTOR_BUTTON_LETTER), ele => ele.textContent))
const rowCount = puzzle.children.length


const handleLetterButtonClick = (e) => {
    const letter = e.target.textContent
    addLetter(letter)
}


const keyboardDisabled = () => currentRow < 0 || currentLetter < 0


const addLetter = (letter) => {
    if (keyboardDisabled()) { return }

    puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[currentLetter].textContent = letter.toUpperCase()
    if (currentLetter < answerWord.length - 1) {
        currentLetter += 1
    }
}


const backspacePress = () => {
    if (keyboardDisabled()) { return }

    if (!(currentLetter == answerWord.length - 1 && puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[currentLetter].textContent != "" || currentLetter == 0)) {
        currentLetter -= 1
    }
    puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[currentLetter].textContent = ""
}


const enterPress = () => {
    if (keyboardDisabled()) { return }

    let guessWord = ""
    puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER).forEach((element) => {
        guessWord = guessWord.concat(element.textContent)
    })
    // handle an enter press, check for completed guess. is complete then update the puzzle
    if (guessWord.length == answerWord.length) {
        updatePuzzle(guessWord)
        prepareNextRow()
        checkEndGame(guessWord)
    }
}


const checkEndGame = (word) => {
    if (word == answerWord || currentRow < 0) {
        setTimeout(() => {
            window.location.replace("/puzzle/")
        }, 2200)
        if (word == answerWord) {
            updateStatus("CORRECT!!!")
        } else if (currentRow < 0) {
            updateStatus(`The answer was ${answerWord}`)
        }
    }
}


const updatePuzzle = (guessword) => {
    let matchedLetters = []
    let containedLetters = []
    if (guessword == answerWord) {
        matchedLetters = Array.from(guessword)
        puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER).forEach((ele) => {
            ele.classList.remove(CLASS_PRESENT)
            ele.classList.add(CLASS_MATCH)
        })
    } else {
        // find letter states and update guessed row
        Array.from(guessword).forEach((l, i) => {
            const c = answerWord[i]
            if (l == c) {
                matchedLetters.push(l)
                puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[i].classList.remove(CLASS_PRESENT)
                puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[i].classList.add(CLASS_MATCH)
            } else if (answerWord.includes(l)) {
                containedLetters.push(l)
                puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[i].classList.add(CLASS_PRESENT)
            } else {
                absentLetters.push(l)
                puzzle.querySelectorAll(SELECTOR_PUZZLE_LETTER)[i].classList.add(CLASS_ABSENT)
            }
        })
    }
    // update the keyboard
    document.querySelectorAll(SELECTOR_BUTTON_LETTER).forEach((element) => {
        const k = element.textContent
        if (absentLetters.includes(k)) {
            element.classList.add(CLASS_ABSENT)
            element.removeEventListener("click", handleLetterButtonClick)
        } else if (matchedLetters.includes(k)) {
            if (element.classList.contains(CLASS_PRESENT)) {
                element.classList.replace(CLASS_PRESENT, CLASS_MATCH)
            } else {
                element.classList.add(CLASS_MATCH)
            }
        } else if (containedLetters.includes(k) && !element.classList.contains(CLASS_PRESENT)) {
            element.classList.add(CLASS_PRESENT)
        }
    })
}


const prepareNextRow = () => {
    if (keyboardDisabled()) { return }

    puzzle.children[currentRow].classList.remove(CLASS_ACTIVE)
    currentRow += 1
    if (currentRow < rowCount) {
        puzzle.children[currentRow].classList.add(CLASS_ACTIVE)
        currentLetter = 0
    } else {
        currentRow = -1
        currentLetter = -1
    }
}


const updateStatus = (message) => {
    statusHolder.textContent = message
}


document.querySelectorAll(SELECTOR_BUTTON_LETTER).forEach((element) => {
    element.addEventListener("click", handleLetterButtonClick)
})


document.querySelector(".backspace-button").addEventListener("click", backspacePress)


document.querySelector(".enter-button").addEventListener("click", enterPress)


document.addEventListener("keyup", (e) => {
    const k = e.key.toUpperCase()
    if (k.length == 1 && isAlphabetic.includes(k) && !absentLetters.includes(k)) {
        addLetter(k)
    } else if (k == "ENTER") {
        enterPress()
    } else if (k == "BACKSPACE") {
        backspacePress()
    }
}, true)

document.addEventListener("DOMContentLoaded", () => {
    puzzle.children[0].classList.add(CLASS_ACTIVE)
})
