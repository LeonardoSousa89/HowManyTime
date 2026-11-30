import { getLocale, type Language } from "../../shared/i18n/locale";

const pt = {
  title: "Seu tempo aqui valeu a pena?",
  intro: "Sua opinião ajuda a melhorar o HowManyTime.",
  rating: "Como você avalia o site?",
  experience: "Como foi sua experiência no nosso site?",
  mobile: "Você usaria uma versão em aplicativo móvel?",
  yes: "Sim",
  no: "Não",
  maybe: "Talvez",
  placeholder: "Conte o que funcionou bem e o que podemos melhorar.",
  privacy:
    "Ao enviar, sua nota e respostas, não enviamos salário nem dados da compra. Evite informações pessoais.",
  submit: "Enviar avaliação",
  skip: "Agora não",
  sending: "Enviando…",
  thanks: "Obrigado pela sua avaliação!",
  error:
    "Não foi possível confirmar o envio. Tente novamente. Suas respostas foram mantidas.",
  invalid:
    "Escolha de 1 a 5 estrelas, escreva sua experiência e responda sobre o aplicativo.",
  close: "Fechar",
  stars: "{count} de 5 estrelas",
} as const;

type Messages = Readonly<Record<keyof typeof pt, string>>;

const messages: Readonly<Record<Language, Messages>> = {
  pt,
  en: {
    title: "Was your time here worthwhile?",
    intro: "Your feedback helps improve HowManyTime.",
    rating: "How would you rate the website?",
    experience: "How was your experience on our website?",
    mobile: "Would you use a mobile app version?",
    yes: "Yes",
    no: "No",
    maybe: "Maybe",
    placeholder: "Tell us what worked well and what we can improve.",
    privacy:
      "By submitting, your rating and answers, we do not send your salary or purchase details. Avoid personal information.",
    submit: "Send feedback",
    skip: "Not now",
    sending: "Sending…",
    thanks: "Thank you for your feedback!",
    error:
      "Unable to confirm submission. Try again. Your answers have been kept.",
    invalid:
      "Choose 1 to 5 stars, describe your experience and answer the mobile app question.",
    close: "Close",
    stars: "{count} out of 5 stars",
  },
  es: {
    title: "¿Valió la pena tu tiempo aquí?",
    intro: "Tu opinión ayuda a mejorar HowManyTime.",
    rating: "¿Cómo valorarías el sitio?",
    experience: "¿Cómo fue tu experiencia en nuestro sitio?",
    mobile: "¿Usarías una versión en aplicación móvil?",
    yes: "Sí",
    no: "No",
    maybe: "Tal vez",
    placeholder: "Cuéntanos qué funcionó bien y qué podemos mejorar.",
    privacy:
      "Al enviar tu valoración y respuestas, no enviamos tu salario ni los datos de la compra. Evita compartir información personal.",
    submit: "Enviar valoración",
    skip: "Ahora no",
    sending: "Enviando…",
    thanks: "¡Gracias por tu valoración!",
    error:
      "No se pudo confirmar el envío. Inténtalo de nuevo. Tus respuestas se han conservado.",
    invalid:
      "Elige de 1 a 5 estrellas, describe tu experiencia y responde sobre la aplicación.",
    close: "Cerrar",
    stars: "{count} de 5 estrellas",
  },
  fr: {
    title: "Votre visite en valait-elle la peine ?",
    intro: "Votre avis nous aide à améliorer HowManyTime.",
    rating: "Quelle note donneriez-vous au site ?",
    experience: "Comment avez-vous vécu votre expérience sur notre site ?",
    mobile: "Utiliseriez-vous une application mobile ?",
    yes: "Oui",
    no: "Non",
    maybe: "Peut-être",
    placeholder:
      "Dites-nous ce qui vous a plu et ce que nous pouvons améliorer.",
    privacy:
      "Lorsque vous envoyez votre note et vos réponses, nous ne transmettons ni votre salaire ni les données de votre achat. Évitez de partager des informations personnelles.",
    submit: "Envoyer mon avis",
    skip: "Pas maintenant",
    sending: "Envoi…",
    thanks: "Merci pour votre avis !",
    error:
      "Impossible de confirmer l’envoi. Réessayez. Vos réponses ont été conservées.",
    invalid:
      "Choisissez de 1 à 5 étoiles, décrivez votre expérience et répondez à la question sur l’application.",
    close: "Fermer",
    stars: "{count} étoiles sur 5",
  },
  de: {
    title: "Hat sich Ihre Zeit hier gelohnt?",
    intro: "Ihr Feedback hilft, HowManyTime zu verbessern.",
    rating: "Wie bewerten Sie die Website?",
    experience: "Wie war Ihre Erfahrung auf unserer Website?",
    mobile: "Würden Sie eine mobile App nutzen?",
    yes: "Ja",
    no: "Nein",
    maybe: "Vielleicht",
    placeholder: "Was hat gut funktioniert und was können wir verbessern?",
    privacy:
      "Wenn du deine Bewertung und Antworten sendest, übermitteln wir weder dein Gehalt noch deine Kaufdaten. Bitte gib keine persönlichen Informationen an.",
    submit: "Bewertung senden",
    skip: "Jetzt nicht",
    sending: "Wird gesendet…",
    thanks: "Vielen Dank für Ihre Bewertung!",
    error:
      "Das Senden konnte nicht bestätigt werden. Versuchen Sie es erneut. Ihre Antworten bleiben erhalten.",
    invalid:
      "Wählen Sie 1 bis 5 Sterne, beschreiben Sie Ihre Erfahrung und beantworten Sie die Frage zur App.",
    close: "Schließen",
    stars: "{count} von 5 Sternen",
  },
  ja: {
    title: "ここでの時間は役に立ちましたか？",
    intro: "ご意見はHowManyTimeの改善に役立ちます。",
    rating: "サイトを評価してください",
    experience: "当サイトを使った感想を教えてください",
    mobile: "モバイルアプリ版を使いたいですか？",
    yes: "はい",
    no: "いいえ",
    maybe: "検討したい",
    placeholder: "良かった点や改善してほしい点を教えてください。",
    privacy:
      "評価と回答を送信する際、給与や購入に関するデータは送信しません。個人情報の入力は避けてください。",
    submit: "評価を送信",
    skip: "今はしない",
    sending: "送信中…",
    thanks: "ご評価ありがとうございます！",
    error:
      "送信を確認できませんでした。再試行してください。回答は保持されています。",
    invalid: "星を1〜5個選び、感想とモバイルアプリについて回答してください。",
    close: "閉じる",
    stars: "5つ星中{count}つ",
  },
};

const failures = {
  pt: {
    configurationError:
      "O serviço de avaliações não está configurado corretamente para receber avaliações. O responsável precisa verificar o projeto e o banco de dados. Suas respostas foram mantidas.",
    permissionError:
      "O serviço de avaliações não autorizou o envio. As regras de acesso ou a verificação de segurança precisam ser revisadas pelo responsável do site.",
    networkError:
      "Não foi possível conectar ao serviço de avaliações. Tente novamente. Suas respostas foram mantidas.",
  },
  en: {
    configurationError:
      "The feedback service is not configured correctly to receive feedback. The site owner must check the project and database. Your answers have been kept.",
    permissionError:
      "The feedback service did not authorize submission. The site owner must review access rules or security verification.",
    networkError:
      "Unable to connect to the feedback service. Try again. Your answers have been kept.",
  },
  es: {
    configurationError:
      "El servicio de valoraciones no está configurado correctamente para recibir valoraciones. El responsable debe revisar el proyecto y la base de datos. Tus respuestas se han conservado.",
    permissionError:
      "El servicio de valoraciones no autorizó el envío. El responsable del sitio debe revisar las reglas de acceso o la verificación de seguridad.",
    networkError:
      "No se pudo conectar con el servicio de valoraciones. Inténtalo de nuevo. Tus respuestas se han conservado.",
  },
  fr: {
    configurationError:
      "Le service d’avis n’est pas correctement configuré pour recevoir les avis. Le responsable doit vérifier le projet et la base de données. Vos réponses sont conservées.",
    permissionError:
      "Le service d’avis n’a pas autorisé l’envoi. Le responsable du site doit vérifier les règles d’accès ou la vérification de sécurité.",
    networkError:
      "Connexion au service d’avis impossible. Réessayez. Vos réponses sont conservées.",
  },
  de: {
    configurationError:
      "Der Bewertungsdienst ist nicht richtig für Bewertungen konfiguriert. Der Betreiber muss Projekt und Datenbank prüfen. Ihre Antworten bleiben erhalten.",
    permissionError:
      "Der Bewertungsdienst hat das Senden nicht autorisiert. Der Betreiber muss die Zugriffsregeln oder die Sicherheitsprüfung prüfen.",
    networkError:
      "Keine Verbindung zum Bewertungsdienst möglich. Versuchen Sie es erneut. Ihre Antworten bleiben erhalten.",
  },
  ja: {
    configurationError:
      "評価サービスが評価を受け取れるよう正しく設定されていません。管理者がプロジェクトとデータベースを確認する必要があります。回答は保持されています。",
    permissionError:
      "評価サービスが送信を許可しませんでした。サイト管理者がアクセスルールまたはセキュリティ検証を確認する必要があります。",
    networkError:
      "評価サービスに接続できませんでした。再試行してください。回答は保持されています。",
  },
} as const satisfies Readonly<
  Record<
    Language,
    Readonly<
      Record<"configurationError" | "permissionError" | "networkError", string>
    >
  >
>;

export type FeedbackMessage = keyof typeof pt | keyof typeof failures.pt;

export const feedbackMessage = (
  key: FeedbackMessage,
  selection?: { language: Language },
): string => {
  const language = (selection ?? getLocale()).language;

  return key in failures[language]
    ? failures[language][key as keyof typeof failures.pt]
    : messages[language][key as keyof typeof pt];
};
