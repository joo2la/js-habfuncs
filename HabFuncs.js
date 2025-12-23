/*
Данная библиотека ориентирован на отель Habboon
И является сборником функций/классов и переменных, которые
Будут полезны (либо вредны) для работы с Habboon
Автор - zewslamer
*/

/*
Мини-документация о том, как работают те или иные функции и за что отвечают классы.

class AlternativeChat
Класс, при объявлении которого создаётся чат. Он копирует поведение основного - игрового SELECTORS.chat_input
Но имеет в себе некоторый функционал, а именно: команды. 
Команды добавляются внутри класса методом addCommand. 
Метод addCommand принимает в себя саму команду(спец-фразу) и функцию, которая будет активироваться при отправке спецфразы в чат.
Чтобы спецфразы не отправлялись в игровой чат - на выходе стоит проверка chat.addEventListener на нажатие Enter, в котором 
Проверяется список команд this.commands. Если команды нет в списке - сообщение отправляется в чат
Если строка начинается с ":" - строка разбивается на команду и аргументы, затем аргументы отправляются вместе с командой(если та существует). 

function getMyNick()
Функция, которая не принимает в себя ничего. Внутри она работает с SELECTORS.me_avatar
А также с SELECTORS.content_area. Функция кликает на селектор Аватара, после чего считывает первую
Строку в контент-зоне (она по умолчанию является ником). На выходе мы получаем строку со своим ником

function getChatMessageList()
Функция, которая не принимает в себя ничего. Внутри она работает с SELECTORS.chat_content
Внутри она считывает доп.контент (в нашем случае - сообщения вида НИК: сообщение)
Записывает их в list и на выходе мы получаем огромный массив данных ввиде чатлога с никами и сообщениями

function getLastMessage(chat)
Функция, которая принимает чатлог и выводит последнее сообщение из чатлога (НИК: сообщение). Имеет строковое значение.

function addFakeMessage(text, options = {})
Функция, которая создаёт фейковое(визуальное) сообщение в твоём чате. 
Принимает в себя само сообщение(text) и настройки(если таковые нужны).
Текст может быть любой длины. 
Настройки имеют такой синтаксис:
styleClass = стиль(номер bubble) и тип текста (1 - обычный, 2 - жирный(крик), 3 - полупрозрачный(шепот)). 
Каждый раз создаёт отдельный div элемент. Большую часть кода занимает плавная анимация подьёма, которая никак не похожа 
Ту что в оригинальной игре.

function setStyleMessage(nickname, style)
Функция, которая изменяет стиль сообщения по никнейму. Внутри себя создаёт несколько функций(applyStyle и прочие вспомогательные).
Отслеживает чат при помощи styleObserver и изменяет класс элемента на нужный(который прописан в style)
Пока-что стакать эффект невозможно(т.е применять стиль для нескольких игроков одновременно)

function sendChatMessage(message) 
Функция, которая отправляет сообщения в чат. Принимает в себя message - основное сообщение. 
Хочется добавить проверку на длинну сообщения в символах. Вставляет сообщение во внутрь chat-input и нажимает энтер. 
При отправке обязательно фокусируется на chat-input(обязательно для Хаббун)

function createInterval(intervalDelay, func) и function deleteInterval(interval)
Вспомогательные функции для работы с интервалами. Позволяют создавать их (сохраняя в переменную. записывая их задержку и функцию)
И удалять(принимает функцию выходную с интервала)

function reloadCache() 
Функция, которая перепроверяет весь сохранённый кэш

function getCachedElements(selector)
Функция, которая проверяет, есть ли кэш в cacheMap
Если нет - сохраняет элемент в неё.


*/

//Переменные
const SELECTORS = {
    chat_input: ".chat-input",
    me_avatar: "d-flex cursor-pointer align-items-center justify-content-center navigation-item item-avatar",
    chat_content: ".chat-content",
    content_area: ".content-area",
    chat_bar: "#toolbar-chat-input-container > div",
    chat_container: ".nitro-chat-widget"
}
let styleObserver = null
let chat_list = null
let myNick = null
let cacheMap = new Map()
let TEMP = null
//Классы
class AlternativeChat {
    constructor() {
        this.commands = new Map()
        this.altChat = this.createChat()
    }
    
    addCommand(command, func) {
        if (!this.commands.has(command)) {
            this.commands.set(command, func)
        }
    }

    createChat() {
    	getCachedElements(SELECTORS.chat_bar)[0].style.opacity = 0
        const chat = document.createElement("input")
        chat.style.cssText = `
        position: fixed;
        opacity: 1;top: 530px;
        left: 36%;
        width: 340px;
        min-height: 30px;
        background: rgba(20, 20, 30, 0.9);
        border: 2px solid rgb(74, 74, 138);
        border-radius: 8px;
        color: white;
        font-family: Arial;
        z-index: 999999;
        cursor: move;
        user-select: none;
        backdrop-filter: blur(5px);
        `;
        
        chat.addEventListener("keydown", (event) => {
            if (event.key === "Enter") {
                const value = chat.value;

                if (value) {
                    if (value.startsWith(":")) {
                        try {
                            let parts = value.split(" ");
                            console.log(parts);
                            let command = parts[0];
                            let args = parts.slice(1);
                            console.log(command);
                            console.log(args);
                            this.commands.get(command)(args);
                        } catch (e) {
                            sendChatMessage(value);
                        }
                    } else {
                        console.log(value);
                        sendChatMessage(value);
                    }
                }
                chat.focus();
                chat.value = "";
            }
        });

        document.body.appendChild(chat);
        return chat;
    }
}

//Функции
function addFakeMessage(text, options = {}) {
    const settings = {
        styleClass: "chat-bubble bubble-34 type-1",
        duration: 1000,
        speed: 0.008,
        ...options
    };

    const messageEl = document.createElement('div');
    messageEl.className = 'bubble-container visible';
    messageEl.innerHTML = `
        <div class="${settings.styleClass}">
            <div class="chat-content">
                <span class="message">${text}</span>
            </div>
        </div>
    `;

    const chatContainer = getCachedElements(SELECTORS.chat_container);
    if (!chatContainer || !chatContainer[0]) {
        return null;
    }
    chatContainer[0].prepend(messageEl);

    setTimeout(() => {
        const startTime = Date.now();
        const containerRect = chatContainer[0].getBoundingClientRect();
        const animate = () => {
            const elapsed = Date.now() - startTime;
            const currentY = -(settings.speed * elapsed);
            messageEl.style.transform = `translateY(${currentY}px)`;
            const msgRect = messageEl.getBoundingClientRect();
            if (msgRect.bottom < containerRect.top) {
                messageEl.remove();
            } else {
                requestAnimationFrame(animate);
            }
        };
        requestAnimationFrame(animate);
    }, settings.duration);
}

function setStyleMessage(nickname, style) {
    if (styleObserver) {
        styleObserver.disconnect();
    }
    
    const applyStyle = () => {
        const chatContainer = getCachedElements(SELECTORS.chat_container);
        if (!chatContainer || !chatContainer[0]) {
            const interval = setInterval(() => {
                const container = getCachedElements(SELECTORS.chat_container);
                if (container && container[0]) {
                    clearInterval(interval);
                    applyStyle();
                }
            }, 500);
            return;
        }

        const changeBubbleStyle = (message) => {
            const username = message.querySelector('.username');
            if (username && username.textContent.includes(nickname)) {
                const bubble = message.querySelector('.chat-bubble');
                if (bubble) bubble.className = `chat-bubble ${style}`;
            }
        };
        
        const allMessages = chatContainer[0].querySelectorAll('.bubble-container');
        allMessages.forEach(changeBubbleStyle);

        styleObserver = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                mutation.addedNodes.forEach((node) => {
                    if (node.nodeType === 1 && node.classList.contains('bubble-container')) {
                        changeBubbleStyle(node);
                    }
                });
            });
        });

        styleObserver.observe(chatContainer[0], { childList: true, subtree: true });
    };

    applyStyle();
}

function getMyNick() {
    getCachedElements(SELECTORS.me_avatar)[0].click()
    return getCachedElements(SELECTORS.content_area)[0].childNodes[0].textContent
}

function getChatMessageList() {
    let chat = []
    chat_list = getCachedElements(SELECTORS.chat_content)[0]
    for (var i = 0; i < chat_list.length; i++) {
        chat.push(chat_list[i].textContent)
    }
    return chat
}

function getLastMessage(chat) {
    return chat[chat.length - 1]
}

function sendChatMessage(message) {
    const chat = getCachedElements(SELECTORS.chat_input)[0]
    const focus = document.activeElement
    if (!chat) {
        return
    } else {
        chat.focus()
        chat.value = message
        chat.dispatchEvent(new KeyboardEvent('keydown', {
            bubbles: true,
            cancelable: true,
            key: 'Enter',
        }));
        chat.value = ""
        focus?.focus()
    }
}

function createInterval(intervalDelay, func) {
    return setInterval(func, intervalDelay)
}

function deleteInterval(interval) {
    clearInterval(interval)
}

function reloadCache() {
    TEMP = new Map(cacheMap)
    cacheMap.clear()
    TEMP.forEach(function(_, key) {
        getCachedElements(key)
    })
    TEMP = null
}

function getCachedElements(selector) {
    if (typeof selector !== "string" || selector.trim() === "") {
        return null
    }
    if (cacheMap.has(selector)) {
        const cachedElements = cacheMap.get(selector);
        const existingElements = Array.from(cachedElements).filter(el => document.contains(el));
        if (existingElements.length > 0) {
            if (existingElements.length !== cachedElements.length) {
                cacheMap.set(selector, existingElements);
            }
            return existingElements;
        } else {
            cacheMap.delete(selector);
            return null;
        }
    } else {
        const elements = document.querySelectorAll(selector)
        if (elements.length > 0) {
            cacheMap.set(selector, elements)
            return elements
        } else {
            return null
        }
    }
}