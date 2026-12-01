ZENVY ADMIN PWA — версия, адаптированная к присланным Firebase Rules

1) В app.js вставь Web App config своего Firebase-проекта.
2) Firebase Authentication: включи Email/Password, создай/используй s77139040@gmail.com и подтверди email.
3) Опубликуй файлы на HTTPS-хостинге (Netlify/GitHub Pages), затем установи PWA через Chrome → меню → Установить приложение.
4) Панель ограничивает вход подтверждённым email s77139040@gmail.com.
5) Панель читает users и меняет только:
   users/{uid}/isVerified
   users/{uid}/verifiedAt
   users/{uid}/verifiedBy
   Это соответствует присланным правилам.

ВАЖНО:
- НЕ заменяй присланные Firebase Rules шаблоном из старой версии.
- В текущих правилах нет adminConfig и нет разрешения на blocked. Поэтому блокировки и удалённые переключатели функций пока выключены.
- Правила каналов и чатов панель не изменяет.
- Firebase Rules сами по себе не могут защитить HTML от просмотра, если он опубликован публично. Но операции в базе проверяются правилами, а вход ограничен email.
- Не помещай service account/private keys в app.js.
