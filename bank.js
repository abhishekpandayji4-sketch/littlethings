const sections=['Luteal phase','Menstrual phase','Follicular phase','Ovulation','Everyday life','Our online friendship','In your own words']
const short=['Before your period','While you’re bleeding','After bleeding stops','Around ovulation','Work, home and rest','How I can help over chat','What you want me to understand']
const explain=[
 'Think about the days before your period. Answer for how you usually feel, even if it changes from month to month.',
 'Think about a typical period, starting with the first day you bleed.',
 'This phase starts on the first day of your period and lasts until ovulation. Here we’ll focus on the days after bleeding stops.',
 'Ovulation is when an ovary releases an egg. If you’re unsure when it happens, you can skip this part.',
 'Set the dates aside for a minute. Think about an ordinary week.',
 'We’re friends online. I’d like to know what helps over chat.',
 'These last few questions are just for you. Leave any of them blank.'
]
const prompts=[]
function add(section,art,title,hint,options='',when=''){
 prompts.push({section,art,title,hint,options:options?options.split('|'):[],when})
}
add(0,43,'How do you know your period is getting close?','What do you usually notice first?')
add(0,29,'How early do you notice those changes?','A rough idea is fine.','The same day|1–2 days before|3–5 days before|A week or more before|It varies|No warning','one')
add(0,48,'How does your mood change before your period?','Choose any feelings you recognise.','More sensitive|Easily annoyed|Low|Worried|Restless|My mood changes quickly|No change')
add(0,49,'When your mood shifts, what does it feel like inside?','You might feel one way and come across differently in a chat.')
add(0,44,'Do little things bother you more than usual?','If a moment comes to mind, what made it difficult?','Often|Sometimes|Rarely|No','one')
add(0,50,'Do you find yourself reading more into a conversation?','For example, wondering what a short reply meant.','Often|Sometimes|Rarely|No','one')
add(0,9,'When you’re irritated, how would you like people to respond?','What helps in that moment?', 'Stay calm|Let me finish|Ask what I need|Give me a little time')
add(0,51,'What helps when everything feels like too much?','Think of something that’s actually worked for you.')
add(0,45,'Do you notice changes in sleep or appetite?','You can add a craving or a change in routine.','Sleep more|Sleep less|Feel hungrier|Lose my appetite|Crave certain foods|No change')
add(0,12,'How do you get through a shift when you feel emotional?','What helps you deal with customers or coworkers on those days?')
add(0,10,'What do people get wrong about your mood on those days?','What might be going on that they can’t see?')
add(0,47,'What would you like people to remember before your period?','Think of something you’d rather not have to explain every month.')
add(1,32,'How do you feel when your period starts?','Think of the first few hours.','Relieved|Tired|Low|Irritated|Like usual')
add(1,52,'Which day is usually hardest?','Count the first day of bleeding as day one.','Day 1|Day 2|Day 3|Later|It varies|No particular day','one')
add(1,53,'How long do you usually bleed?','You can write the number of days if you know it.','1–2 days|3–4 days|5–6 days|7 days or more|It varies','one')
add(1,33,'What physical discomfort do you usually have?','Choose what you experience or write your own.','Cramps|Back pain|Leg pain|Headache|Bloating|Feeling sick|Heavy flow|Low energy|No symptoms')
add(1,4,'How bad does the pain get?','Think about when it hurts most. Zero means no pain.','', 'pain')
add(1,5,'How does the pain affect your mood?','Does it change how you feel about talking to someone?')
add(1,3,'What changes in your daily routine during your period?','Think about sleep, getting ready or plans you put off.')
add(1,60,'What’s the hardest part of working on your period?','Think about a typical shift.','Standing for hours|Finding time for breaks|Changing period products|Keeping up with orders|Talking to customers|No change')
add(1,46,'What usually makes you feel physically better?','Choose what brings you relief.','A heat pack|A blanket|A warm drink|Lying down|Moving around|Nothing helps')
add(1,54,'What makes the discomfort worse?','You can mention an activity, a place or a time of day.')
add(1,35,'What do you like to eat or drink on your period?','A favourite meal, snack or drink is enough.')
add(1,38,'Is there any food you’d rather avoid then?','It might be the smell, taste or how it makes you feel.')
add(1,34,'How easy is it to choose food that suits you on those days?','There’s no right answer.','I know what suits me|It changes each time|I’d like a few ideas','one')
add(1,42,'When you’re in pain, do you usually tell anyone?','You don’t have to say who.','I usually say so|Only if someone asks|I prefer to handle it quietly|It depends','one')
add(1,55,'What do you wish you had on difficult period days?','It could be something practical, a bit more time or a kind word.')
add(2,15,'How do you feel once the bleeding stops?','What’s the first difference you notice?')
add(2,7,'How soon does your energy come back?','Think about how much you feel up to doing.','Right away|After a day or two|It takes longer|It varies|No change','one')
add(2,56,'Do you notice any change in confidence or motivation?','For example, feeling more ready to try something or start a task.')
add(2,57,'What do you look forward to doing again?','It can be something small you enjoy.')
add(2,58,'Does any discomfort stay after your period?','If so, what lingers and for how long?')
add(3,40,'Can you usually tell when you’re ovulating?','You don’t need to guess. Choose “Not sure” or “No” to move on.','Yes|Sometimes|Not sure|No','one')
add(3,2,'What changes do you notice in your body around then?','Only describe what you remember.')
add(3,59,'How do you feel emotionally around that time?','It’s okay if it feels like any other day.','Calm|Cheerful|Sensitive|Low|Like usual')
add(3,6,'If you feel uncomfortable then, what helps?','You can skip this if you don’t notice any discomfort.')
add(4,13,'What takes the most out of you in a normal week?','It could be work, home or something else.')
add(4,24,'What do you need first after a long shift?','Imagine you’ve just got home.','Some quiet|Something to eat|A shower|Sleep|A chat')
add(4,25,'How do you take care of yourself when you’re worn out?','Think about what helps both your body and your mood.')
add(4,28,'What do you handle alone that you’d sometimes like help with?','No need to give personal details.')
add(4,39,'How easy is it for you to ask for help?','What makes asking easier or harder?','I can ask directly|It’s easier if someone offers|I prefer to handle it myself|It depends','one')
add(4,41,'What small thing can turn a bad day around?','What’s made you smile on a rough day recently?')
add(4,16,'What makes you feel genuinely cared for?','Think of a time someone got it right.')
add(4,36,'What do people do to help that you actually dislike?','What would you prefer instead?')
add(5,17,'If you text me “I had a bad day,” what would you like me to do first?','You can write the exact reply you’d want to read.')
add(5,63,'When you tell me about a problem, what helps most?','Pick what you’d want from our chat.','Just listen|Reassure me|Help me think of a solution|Ask before giving advice')
add(5,11,'When your mood changes quickly, how should I talk to you?','Think about the tone or pace of our conversation.')
add(5,61,'If you go quiet, when should I check in?','You never owe me a quick reply.','One text later|The next day|Wait for me to message first|Ask me each time','one')
add(5,62,'How do you feel about reminders to eat, drink water or rest?','You can tell me if some reminders are welcome and others aren’t.','I like them|Only when I ask|I’d rather skip reminders','one')
add(5,27,'What kind of message would feel good after a long shift?','A joke, a short voice note, a simple goodnight or something else?')
add(5,19,'Are there jokes or comments I should skip when you’re feeling sensitive?','You can describe the kind of joke without repeating it.')
add(5,8,'Is there anything you’d like me to do differently as a friend?','Even a small change in how we chat counts.')
add(6,18,'What are you tired of explaining to people?','You can just name the topic.')
add(6,1,'What part of your personality do people often misunderstand?','How would you describe it in your own words?')
add(6,26,'What does being understood mean to you?','What would someone do that tells you they get it?')
add(6,22,'What’s one thing you’d like me to remember about you?','Something that matters to you, in or outside our chats.')
add(6,23,'Is there anything else you’d like me to understand?','Leave this blank if you’ve said everything you wanted to.')
