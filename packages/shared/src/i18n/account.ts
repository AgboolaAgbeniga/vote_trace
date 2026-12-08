import type { SupportedLocale } from "./types.ts";

export interface AccountStrings {
  loginEyebrow: string;
  loginTitle: string;
  loginDesc: string;
  loginDivider: string;
  loginIdentifierLabel: string;
  loginPasswordLabel: string;
  loginSubmitBtn: string;
  loginSubmittingBtn: string;
  loginNoAccount: string;
  loginCreateLink: string;
  registerEyebrow: string;
  registerTitle: string;
  registerDesc: string;
  registerPrivacyTitle: string;
  registerPrivacyDesc: string;
  registerDivider: string;
  registerDisplayNameLabel: string;
  registerEmailLabel: string;
  registerPhoneLabel: string;
  registerPasswordLabel: string;
  registerSubmitBtn: string;
  registerHaveAccount: string;
  registerSignInLink: string;
  verifyEyebrow: string;
  verifyTitle: string;
  verifyDesc: string;
  verifyOtpLabel: string;
  verifySubmitBtn: string;
  onboardingEyebrow: string;
  onboardingTitle: string;
  onboardingDesc: string;
  onboardingSaveBtn: string;
  profileEyebrow: string;
  profileTitle: string;
  profileDesc: string;
  profileAccountCardLabel: string;
  profileSavedPuLabel: string;
  profileChangePuBtn: string;
  profileSelectPuBtn: string;
  profileSignOutBtn: string;
  profileHistoryHeading: string;
  profileNoHistory: string;
}

export const ACCOUNT_STRINGS: Record<SupportedLocale, AccountStrings> = {
  en: {
    loginEyebrow: "CITIZEN ACCOUNT ACCESS",
    loginTitle: "SIGN IN TO VOTETRACE",
    loginDesc:
      "Sign in with Google or your registered email/phone to submit polling-unit evidence and manage your saved polling unit.",
    loginDivider: "OR SIGN IN WITH EMAIL / PHONE",
    loginIdentifierLabel: "EMAIL ADDRESS OR PHONE NUMBER",
    loginPasswordLabel: "PASSWORD",
    loginSubmitBtn: "SIGN IN TO REPORT",
    loginSubmittingBtn: "SIGNING IN...",
    loginNoAccount: "New to VoteTrace Nigeria?",
    loginCreateLink: "Create an account",
    registerEyebrow: "CITIZEN ACCOUNT",
    registerTitle: "REGISTER TO REPORT",
    registerDesc:
      "Create a verified account once, save your default polling unit, and submit polling-unit results in seconds on election day.",
    registerPrivacyTitle: "CITIZEN PRIVACY PROTECTION",
    registerPrivacyDesc:
      "Your name, email, phone number, and account ID are never shown on public polling-unit pages, public APIs, or downloadable evidence bundles.",
    registerDivider: "OR REGISTER WITH EMAIL / PHONE",
    registerDisplayNameLabel: "DISPLAY NAME",
    registerEmailLabel: "EMAIL ADDRESS",
    registerPhoneLabel: "PHONE NUMBER (OPTIONAL)",
    registerPasswordLabel: "PASSWORD (MIN 8 CHARACTERS)",
    registerSubmitBtn: "CREATE CITIZEN ACCOUNT",
    registerHaveAccount: "Already registered?",
    registerSignInLink: "Sign in",
    verifyEyebrow: "ACCOUNT VERIFICATION",
    verifyTitle: "VERIFY YOUR CONTACT",
    verifyDesc:
      "Enter the 6-digit verification code sent to your email or phone to activate election-day reporting.",
    verifyOtpLabel: "VERIFICATION CODE (6 DIGITS)",
    verifySubmitBtn: "VERIFY ACCOUNT",
    onboardingEyebrow: "POLLING-UNIT SETUP",
    onboardingTitle: "SELECT YOUR POLLING UNIT",
    onboardingDesc:
      "Save your regular polling unit once so Form EC8A reporting opens ready in one tap on election day.",
    onboardingSaveBtn: "SAVE DEFAULT POLLING UNIT",
    profileEyebrow: "CITIZEN ACCOUNT",
    profileTitle: "MY PROFILE & REPORTING HISTORY",
    profileDesc:
      "Manage your verification status, saved default polling unit, preferred language, and submitted evidence receipts.",
    profileAccountCardLabel: "VERIFIED ACCOUNT SUMMARY",
    profileSavedPuLabel: "SAVED DEFAULT POLLING UNIT",
    profileChangePuBtn: "CHANGE SAVED POLLING UNIT",
    profileSelectPuBtn: "SELECT DEFAULT POLLING UNIT",
    profileSignOutBtn: "SIGN OUT",
    profileHistoryHeading: "MY SUBMISSION RECEIPTS",
    profileNoHistory: "You have not submitted any polling-unit reports yet.",
  },
  ha: {
    loginEyebrow: "SHIGA ASUSUN ƊAN ƘASA",
    loginTitle: "SHIGA VOTETRACE",
    loginDesc:
      "Shiga da Google ko imel/lambar wayarka don aika sakamakon rumfar zaɓe da sarrafa rumfarka.",
    loginDivider: "KO SHIGA DA IMEL / LAMBAR WAYA",
    loginIdentifierLabel: "ADIreshin IMEL KO LAMBAR WAYA",
    loginPasswordLabel: "KALMAR SIRRI",
    loginSubmitBtn: "SHIGA DON AIKA RAHOTO",
    loginSubmittingBtn: "ANA SHIGA...",
    loginNoAccount: "Sabon mai amfani da VoteTrace Nigeria?",
    loginCreateLink: "Buɗe sabon asusu",
    registerEyebrow: "ASUSUN ƊAN ƘASA",
    registerTitle: "YI RAJISTA DON AIKA RAHOTO",
    registerDesc:
      "Buɗe asusu sau ɗaya, ajiye rumfar zaɓenka, sannan ka riƙa tura sakamako cikin sauƙi a ranar zaɓe.",
    registerPrivacyTitle: "KARE SIRRIN ƊAN ƘASA",
    registerPrivacyDesc:
      "Ba a taɓa nuna sunanka, imel, lambar waya, ko lambar asusunka a shafukan jama'a ba.",
    registerDivider: "KO YI RAJISTA DA IMEL / LAMBAR WAYA",
    registerDisplayNameLabel: "SUNAN NUNAWA",
    registerEmailLabel: "ADIreshin IMEL",
    registerPhoneLabel: "LAMBAR WAYA (NA ZAƁI)",
    registerPasswordLabel: "KALMAR SIRRI (AƘALLA HARUFFA 8)",
    registerSubmitBtn: "ƘIRƘIRI ASUSUN ƊAN ƘASA",
    registerHaveAccount: "Kana da asusu tuni?",
    registerSignInLink: "Shiga yanzu",
    verifyEyebrow: "TABBATAR DA ASUSU",
    verifyTitle: "TABBATAR DA IMEL KO WAYA",
    verifyDesc:
      "Shigar da lambar tabbatarwa mai lambobi 6 da aka aiko maka don fara aika rahoton ranar zaɓe.",
    verifyOtpLabel: "LAMBAR TABBATARWA (LAMBOBI 6)",
    verifySubmitBtn: "TABBATAR DA ASUSU",
    onboardingEyebrow: "SAITA RUMFAR ZAƁE",
    onboardingTitle: "ZAƁI RUMFAR ZAƁENKA",
    onboardingDesc:
      "Ajiye rumfar zaɓenka sau ɗaya domin aika Form EC8A cikin sauri a ranar zaɓe.",
    onboardingSaveBtn: "AJIYE RUMFAR ZAƁE",
    profileEyebrow: "ASUSUN ƊAN ƘASA",
    profileTitle: "BAYANAINA DA TARIHIN RAHOTO",
    profileDesc:
      "Sarrafa matsayin tabbatarwa, rumfar zaɓen da aka ajiye, harshen da aka fi so, da rasit ɗin shaida.",
    profileAccountCardLabel: "TAƘAITACCEN BAYANIN ASUSU",
    profileSavedPuLabel: "RUMFAR ZAƁEN DA AKA AJIYE",
    profileChangePuBtn: "CANZA RUMFAR ZAƁE",
    profileSelectPuBtn: "ZAƁI RUMFAR ZAƁE",
    profileSignOutBtn: "FITA DAGA ASUSU",
    profileHistoryHeading: "RASIT ƊIN SHAIDATA",
    profileNoHistory: "Ba ka aika wani rahoton rumfar zaɓe tukuna ba.",
  },
  yo: {
    loginEyebrow: "ÌWỌLÉ ARÁÀLÚ",
    loginTitle: "WỌLÉ SÍ VOTETRACE",
    loginDesc:
      "Wọlé pẹ̀lú Google tàbí ìmeèlì/nọ́ńbà fóònù rẹ láti fi èsì ìbùdó ìdìbò ránṣẹ́.",
    loginDivider: "TÀBÍ WỌLÉ PẸ̀LÚ ÌMEÈLÌ / FÓÒNÙ",
    loginIdentifierLabel: "ÀDÍRẸ́Ẹ̀SÌ ÌMEÈLÌ TÀBÍ NỌ́ŃBÀ FÓÒNÙ",
    loginPasswordLabel: "Ọ̀RỌ̀ AṢÍNÀ",
    loginSubmitBtn: "WỌLÉ LÁTI FI ÌRÒYÌN RÁNṢẸ́",
    loginSubmittingBtn: "Ń WỌLÉ...",
    loginNoAccount: "Ṣé tuntun ni ọ́ lórí VoteTrace Nigeria?",
    loginCreateLink: "Ṣí àkáwọ́ntì tuntun",
    registerEyebrow: "ÀKÁWỌ́NTÌ ARÁÀLÚ",
    registerTitle: "FORÚKỌSÍLẸ̀ LÁTI FI ÌRÒYÌN RÁNṢẸ́",
    registerDesc:
      "Dá àkáwọ́ntì sílẹ̀ lẹ́ẹ̀kan, tọ́jú ìbùdó ìdìbò rẹ, kí o sì fi èsì ránṣẹ́ ní ìrọ̀rùn ní ọjọ́ ìdìbò.",
    registerPrivacyTitle: "ÌDÁÀBÒBÒ ÀṢÍRÍ ARÁÀLÚ",
    registerPrivacyDesc:
      "Orúkọ rẹ, ìmeèlì, nọ́ńbà fóònù, àti ID àkáwọ́ntì rẹ kò ní hàn lójú ìwé gbogbo ènìyàn rárá.",
    registerDivider: "TÀBÍ FORÚKỌSÍLẸ̀ PẸ̀LÚ ÌMEÈLÌ / FÓÒNÙ",
    registerDisplayNameLabel: "ORÚKỌ ÌHÀN",
    registerEmailLabel: "ÀDÍRẸ́Ẹ̀SÌ ÌMEÈLÌ",
    registerPhoneLabel: "NỌ́ŃBÀ FÓÒNÙ (ÀṢÀÀYÀN)",
    registerPasswordLabel: "Ọ̀RỌ̀ AṢÍNÀ (Ó KÉRÉ JÙ LẸ́TÀ 8)",
    registerSubmitBtn: "ṢÍ ÀKÁWỌ́NTÌ ARÁÀLÚ",
    registerHaveAccount: "Ṣé o ti forúkọsílẹ̀ tẹ́lẹ̀?",
    registerSignInLink: "Wọlé báyìí",
    verifyEyebrow: "ÌDÁNILÓJÚ ÀKÁWỌ́NTÌ",
    verifyTitle: "FIDÍ ÌMEÈLÌ TÀBÍ FÓÒNÙ MÚLẸ̀",
    verifyDesc:
      "Tẹ kóòdù onínọ́ńbà 6 tí a fi ránṣẹ́ sí ọ láti ṣí ìfìránṣẹ́ ọjọ́ ìdìbò.",
    verifyOtpLabel: "KÓÒDÙ ÌDÁNILÓJÚ (NỌ́ŃBÀ 6)",
    verifySubmitBtn: "FIDÍ ÀKÁWỌ́NTÌ MÚLẸ̀",
    onboardingEyebrow: "ÌṢÈTÒ ÌBÙDÓ ÌDÌBÒ",
    onboardingTitle: "YAN ÌBÙDÓ ÌDÌBÒ RẸ",
    onboardingDesc:
      "Tọ́jú ìbùdó ìdìbò rẹ lẹ́ẹ̀kan kí ìfìránṣẹ́ Form EC8A lè yá ní ọjọ́ ìdìbò.",
    onboardingSaveBtn: "TỌ́JÚ ÌBÙDÓ ÌDÌBÒ",
    profileEyebrow: "ÀKÁWỌ́NTÌ ARÁÀLÚ",
    profileTitle: "ÀKỌSÍLẸ̀ MI ÀTI ÌTÀN ÌRÒYÌN",
    profileDesc:
      "Ṣàkóso ipò ìdánilójú rẹ, ìbùdó ìdìbò tí a tọ́jú, èdè tí o fẹ́, àti àwọn ìwé ẹ̀rí rẹ.",
    profileAccountCardLabel: "ÀKÓPỌ̀ ÀKÁWỌ́NTÌ TÍ A FIDÍ MÚLẸ̀",
    profileSavedPuLabel: "ÌBÙDÓ ÌDÌBÒ TÍ A TỌ́JÚ",
    profileChangePuBtn: "YÍ ÌBÙDÓ ÌDÌBÒ PADÀ",
    profileSelectPuBtn: "YAN ÌBÙDÓ ÌDÌBÒ",
    profileSignOutBtn: "JÁDE NÍNÚ ÀKÁWỌ́NTÌ",
    profileHistoryHeading: "ÀWỌN ÌWÉ Ẹ̀RÍ ÌFÌRÁNṢẸ́ MI",
    profileNoHistory: "O kò tíì fi ìròyìn ìbùdó ìdìbò kankan ránṣẹ́ síbẹ̀.",
  },
  ig: {
    loginEyebrow: "NBANYE AKAỤNTỤ",
    loginTitle: "BANYE NA VOTETRACE",
    loginDesc:
      "Banye na Google ma ọ bụ email/ekwentị gị iji ziga ihe àkàebe ebe ntụli aka.",
    loginDivider: "MA Ọ BỤ JIRI EMAIL / EKWENTỊ BANYE",
    loginIdentifierLabel: "EMAIL MA Ọ BỤ NỌMBA EKWENTỊ",
    loginPasswordLabel: "OKWUNTỤGHE",
    loginSubmitBtn: "BANYE IJI ZIGA AKỤKỌ",
    loginSubmittingBtn: "NA-ABANYE...",
    loginNoAccount: "Ị bụ onye ọhụrụ na VoteTrace Nigeria?",
    loginCreateLink: "Mepụta akaụntụ",
    registerEyebrow: "AKAỤNTỤ ONYE OBODO",
    registerTitle: "DEBANYE AHA IJI ZIGA AKỤKỌ",
    registerDesc:
      "Mepụta akaụntụ otu ugboro, chekwaa ebe ntụli aka gị, ma ziga nsonaazụ ngwa ngwa n'ụbọchị ntụli aka.",
    registerPrivacyTitle: "NCHEBE NZUZO ONYE OBODO",
    registerPrivacyDesc:
      "Aha gị, email, nọmba ekwentị, na ID akaụntụ gị anaghị apụta na ibe ọha ma ọ bụ API ọha.",
    registerDivider: "MA Ọ BỤ JIRI EMAIL / EKWENTỊ DEBANYE AHA",
    registerDisplayNameLabel: "AHA NGOSỊ",
    registerEmailLabel: "ADRESỊ EMAIL",
    registerPhoneLabel: "NỌMBA EKWENTỊ (NHỌRỌ)",
    registerPasswordLabel: "OKWUNTỤGHE (PEKATA MPE MKPỤRỤ 8)",
    registerSubmitBtn: "MEPỤTA AKAỤNTỤ ONYE OBODO",
    registerHaveAccount: "Ị debanyela aha mbụ?",
    registerSignInLink: "Banye ugbu a",
    verifyEyebrow: "NKWENYE AKAỤNTỤ",
    verifyTitle: "KWENYE EMAIL MA Ọ BỤ EKWENTỊ",
    verifyDesc:
      "Tinye koodu nọmba 6 e zigaara gị iji rụọ ọrụ nnyefe ụbọchị ntụli aka.",
    verifyOtpLabel: "KOODU NKWENYE (NỌMBA 6)",
    verifySubmitBtn: "KWENYE AKAỤNTỤ",
    onboardingEyebrow: "NHỌRỌ EBE NTỤLI AKA",
    onboardingTitle: "HỌRỌ EBE NTỤLI AKA GỊ",
    onboardingDesc:
      "Chekwaa ebe ntụli aka gị otu ugboro ka Form EC8A dị njikere ozugbo n'ụbọchị ntụli aka.",
    onboardingSaveBtn: "CHEKWAA EBE NTỤLI AKA",
    profileEyebrow: "AKAỤNTỤ ONYE OBODO",
    profileTitle: "PROFAỊLỤ M NA AKỤKỌ NNYEFE",
    profileDesc:
      "Jikwaa ọnọdụ nkwenye gị, ebe ntụli aka e chekwara, asụsụ ị họọrọ, na akwụkwọ nnata gị.",
    profileAccountCardLabel: "NCHỊKỌTA AKAỤNTỤ E KWENYERE",
    profileSavedPuLabel: "EBE NTỤLI AKA E CHEKWARA",
    profileChangePuBtn: "GWANWOO EBE NTỤLI AKA",
    profileSelectPuBtn: "HỌRỌ EBE NTỤLI AKA",
    profileSignOutBtn: "PỤỌ N'AKAỤNTỤ",
    profileHistoryHeading: "AKWỤKWỌ NNATA NNYEFE M",
    profileNoHistory: "Ị zịbeghị akụkọ ebe ntụli aka ọ bụla ka.",
  },
  pcm: {
    loginEyebrow: "CITIZEN ACCOUNT LOGIN",
    loginTitle: "SIGN IN TO VOTETRACE",
    loginDesc:
      "Sign in with Google or your email/phone to send polling-unit results and manage your saved polling unit.",
    loginDivider: "OR SIGN IN WITH EMAIL / PHONE",
    loginIdentifierLabel: "EMAIL ADDRESS OR PHONE NUMBER",
    loginPasswordLabel: "PASSWORD",
    loginSubmitBtn: "SIGN IN TO REPORT",
    loginSubmittingBtn: "SIGNING IN...",
    loginNoAccount: "New to VoteTrace Nigeria?",
    loginCreateLink: "Create new account",
    registerEyebrow: "CITIZEN ACCOUNT",
    registerTitle: "REGISTER TO REPORT",
    registerDesc:
      "Create verified account once, save your polling unit, and send polling-unit results sharp-sharp on election day.",
    registerPrivacyTitle: "CITIZEN PRIVACY PROTECTION",
    registerPrivacyDesc:
      "Your name, email, phone number, and account ID no go ever show for public pages, public APIs, or downloaded evidence files.",
    registerDivider: "OR REGISTER WITH EMAIL / PHONE",
    registerDisplayNameLabel: "DISPLAY NAME",
    registerEmailLabel: "EMAIL ADDRESS",
    registerPhoneLabel: "PHONE NUMBER (OPTIONAL)",
    registerPasswordLabel: "PASSWORD (MIN 8 CHARACTERS)",
    registerSubmitBtn: "CREATE CITIZEN ACCOUNT",
    registerHaveAccount: "You don register before?",
    registerSignInLink: "Sign in",
    verifyEyebrow: "ACCOUNT VERIFICATION",
    verifyTitle: "VERIFY YOUR CONTACT",
    verifyDesc:
      "Enter the 6-digit code wey we send to your email or phone to activate reporting.",
    verifyOtpLabel: "VERIFICATION CODE (6 DIGITS)",
    verifySubmitBtn: "VERIFY ACCOUNT",
    onboardingEyebrow: "POLLING-UNIT SETUP",
    onboardingTitle: "PICK YOUR POLLING UNIT",
    onboardingDesc:
      "Save your polling unit once make Form EC8A reporting open fast-fast on election day.",
    onboardingSaveBtn: "SAVE DEFAULT POLLING UNIT",
    profileEyebrow: "CITIZEN ACCOUNT",
    profileTitle: "MY PROFILE & REPORT HISTORY",
    profileDesc:
      "Manage your verification badge, saved polling unit, preferred language, and submitted evidence receipts.",
    profileAccountCardLabel: "VERIFIED ACCOUNT SUMMARY",
    profileSavedPuLabel: "SAVED DEFAULT POLLING UNIT",
    profileChangePuBtn: "CHANGE SAVED POLLING UNIT",
    profileSelectPuBtn: "PICK DEFAULT POLLING UNIT",
    profileSignOutBtn: "SIGN OUT",
    profileHistoryHeading: "MY SUBMITTED RECEIPTS",
    profileNoHistory: "You never send any polling-unit report yet.",
  },
};
