const chatForm = document.getElementById('chatForm');
const chatBox = document.getElementById('chatBox');
const messageInput = document.getElementById('messageInput');
const fileInput = document.getElementById('fileInput');

// رمز API الخاص بك
const API_KEY = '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';
const API_URL = 'https://api.openai.com/v1/chat/completions';

function addMessage(content, sender) {
    const msg = document.createElement('div');
    msg.classList.add('message', sender);

    if (typeof content === 'string') {
        msg.textContent = content;
    } else if (content instanceof File) {
        if (content.type.startsWith('image/')) {
            const img = document.createElement('img');
            img.src = URL.createObjectURL(content);
            img.classList.add('preview');
            msg.appendChild(img);
        } else {
            msg.textContent = `تم إرسال الملف: ${content.name}`;
        }
    }

    chatBox.appendChild(msg);
    chatBox.scrollTop = chatBox.scrollHeight;
}

chatForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    const file = fileInput.files[0];

    if (!text && !file) return;

    if (text) addMessage(text, 'user-message');
    if (file) addMessage(file, 'user-message');

    messageInput.value = '';
    fileInput.value = '';

    try {
        let contentText = text;

        if (file) {
            contentText += `\nتم رفع ملف باسم: ${file.name}`;
        }

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${API_KEY}`
            },
            body: JSON.stringify({
                model: "gpt-3.5-turbo",
                messages: [{role: "user", content: contentText}]
            })
        });

        const data = await response.json();
        const aiReply = data.choices?.[0]?.message?.content || "لم يتم تلقي رد.";
        addMessage(aiReply, 'ai-message');
    } catch (error) {
        console.error(error);
        addMessage("حدث خطأ أثناء التواصل مع API.", 'ai-message');
    }
});