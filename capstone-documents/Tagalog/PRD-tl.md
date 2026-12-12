# RESQCHARGE — Ano ang kailangan nating i-build?

**Draft ng capstone design para ma-review ng team · Barangay Fairview, Quezon City**

## Ano yung goal natin?

Gusto nating maiwasang makuha ng ibang tao yung mga phone habang naka-charge sa evacuation center. Gusto rin nating mabawasan yung oras ng staff sa pagbabantay. Para sa defense, gagawa tayo ng isang charging station na gumagana kahit walang internet. May **anim na locker na gumagana nang hiwalay sa isa’t isa**. Isang pamilya bawat locker, hanggang dalawang phone ang kasya. Gagawa at magte-test muna tayo ng isa bago natin gawin yung lima pa. Anim lang muna ang kaya ng prototype. Hindi pa natin alam kung ilang pamilya ang sabay-sabay na magcha-charge sa pinaka-busy na oras.

Lima ang sumagot sa unang survey. Lahat sila, tingin nila puwedeng mawala o manakaw yung phone sa public charging area (B2). Sa D4, lahat sila pumili ng “kailangan” o “kailangang-kailangan” pagdating sa maayos na pag-assign ng puwesto sa mga magcha-charge.

Sa mga sagot na meron tayo, yung barangay secretary lang ang nagbigay ng details kung paano nila pinapatakbo yung center. Sabi niya, regular na may bantay sa charging area, sapat na yung sampung saksakan at dalawa o tatlong staff ang nagbabantay sa center. Walang nakalagay sa mga sagot na may na-record na nakawan sa charging table. Sa tests natin, susubukan natin kung sino ang makakabukas ng locker. Oorasan din natin yung trabaho ng staff at bibilangin kung ilang beses nilang kailangang tumulong.

## Paano gagamitin yung station?

| Step | Ano ang dapat mangyari? |
| --- | --- |
| Pagdating | Ilagay yung station sa tabi ng help desk. Mag-iwan ng space para makadaan agad yung mga babalik para kumuha ng phone. Sa malapit lang pipila yung mga pamilya. Kung sino ang nauna, siya ang unang gagamit. Saka lang mag-register pag may bakanteng locker na gumagana. Bawat pamilya, isang locker lang ang puwedeng gamitin nang sabay. I-check sa barangay kung anong number o code ang gagamitin para malaman kung saang pamilya naka-assign yung locker. |
| Registration | Iisang phone ng help desk ang gagamitin ng mga volunteer. Dapat connected ito sa local network ng station. Isang miyembro ng pamilya na nandun ang magpapa-scan ng daliri sa cabinet para sa session na ito. Kung hindi siya makapag-register, puwedeng pumalit yung kapamilya niyang kasama niya. Sa normal na pickup, kung sino yung nag-register, siya lang ang puwedeng kumuha. Kung walang makapag-register, ituro sa kanila yung charging area na may bantay. |
| Paglagay ng mga phone | Mag-assign ng bakanteng locker. Dapat may dalawang maikling cable sa bawat locker na madaling palitan ng staff. Bawat cable may USB-C, Lightning at Micro-USB na dulo. Ihiga nang magkatabi yung dalawang phone para kita pareho. Ipa-check sa nag-register kung parehong nagcha-charge. Huwag nang isama sa registration kung ilang phone ang iiwan. |
| Start ng charging | Dapat ma-detect ng station na nakasara yung pinto at ma-check kung kumagat talaga yung lock. Saka lang ipakitang naka-lock na, simulan yung 60-minute timer at ipakita kung anong oras ang pickup. Kung ayaw mag-lock, ipasara ulit nang isang beses. Kung ayaw pa rin, ipakuha sa pamilya yung mga phone, i-alert yung staff at alisin muna yung locker sa listahan ng puwedeng gamitin. Sa kanila pa rin yung turn na yun. |
| Silip o kuha ng isang phone | Pag match yung fingerprint, pindutin yung blue na button. Yung locker lang ng nag-scan ang bubukas. Puwede siyang magbasa ng message o kunin muna yung isang phone. Pagkasara, i-check ulit ng station kung naka-lock na. Tuloy lang yung dating timer. |
| Final pickup | Pag match yung fingerprint, pindutin yung green para buksan yung sariling locker. Kunin lahat ng natitirang phone. Silipin kung may naiwan, isara yung pinto, tapos pindutin ulit yung green para i-confirm na wala nang laman. Tapusin yung session. Bago ipagamit ulit yung locker, i-check kung deleted na yung fingerprint record at alisin yung link ng registration sa locker. Kung gusto ulit mag-charge, pila ulit sa dulo at register ulit. |
| Time limit | Pag umabot na sa 60 minutes yung charging time na may power, ihinto yung charging at mag-send ng alert sa help desk. Naka-lock pa rin yung pinto at active pa rin yung registration. Hindi tayo maglalagay ng current sensor sa bawat locker o magse-send ng alert pag maagang na-full charge. Hindi natin malalaman sa current lang kung ilang percent na ang battery o kung may phone pa sa loob. |

Iisa yung display, fingerprint reader at pares ng button sa harap ng cabinet para sa lahat ng locker. Dapat madaling basahin yung labels at may instructions sa Filipino at English. Kahit nakaupo, dapat abot lahat ng anim na locker at mga control. Gumawa ng full-size mockup para masubukan kung abot yung mga pinto at cable. Dapat laging kita yung status ng pinto. Dapat madali ring malaman kung reminder lang na bukas pa yung pinto o alarm dahil biglang bumukas yung naka-lock na locker.

## Paano kung may problema? Kailan tutulong yung staff?

- **Naiwang bukas yung pinto.** Kung normal na binuksan yung locker pero isang minuto nang bukas, magpatunog ng maikling reminder at ipakita yung locker number. Pag umabot ng dalawang minuto, i-alert yung staff nang isang beses. Sa parehong pamilya pa rin yung locker. Kung naka-lock na tapos biglang bumukas, i-alert agad yung staff. I-save yung record at ipakita kung aling pinto yung bumukas.
- **Ayaw tanggapin yung fingerprint.** Pag dalawang beses nang pumalya yung scan, iche-check ng staff na may permission kung siya talaga yung nag-register. Sundin yung process na kinumpirma ng barangay. Piliin yung active registration niya, tapos i-check kung tama yung locker na naka-link dito. I-record yung pagbukas. Sa final pickup, kailangan pa ring i-confirm na walang naiwan.
- **Late yung kukuha.** Pag time na at may nakapila, isang beses tatawagin ng staff yung locker number. Pag lumipas pa ang 30 minutes, puwede lang ilipat yung mga phone kung may naghihintay pa, may safe na paglalagyan at kayang i-check ng staff sa pickup kung sino talaga yung nag-register. Bago gawing available ulit yung locker, i-record kung ano mismo yung kinuha, anong oras, saang locker galing at kanino ipinasa. Kung may kulang sa mga kailangan, iwan munang naka-lock yung locker at active yung session.
- **Emergency.** Sa phone ng help desk, maglagay ng control na staff lang ang puwedeng gumamit para mabuksan lahat ng anim na pinto. Kailangan munang ilagay yung staff PIN at i-confirm na bubuksan lahat. Pag normal na pickup na may tulong ng staff, yung locker lang na naka-link sa piniling session ang bubukas. I-log lahat ng pagbukas gamit ang staff access. Kung pare-pareho sila ng PIN, hindi natin malalaman sa PIN lang kung sinong staff ang gumamit.
- **Disconnected yung phone ng help desk.** Pause muna ang registration pero tuloy pa rin yung pickup gamit yung station. Pag biglang bumukas yung naka-lock na pinto, tutunog yung alarm sa cabinet at makikita sa display yung locker number. Pag connected na ulit yung phone, ipakita yung mga pending alert.

## Paano kung mag-brownout o mag-restart?

Pag brownout, i-pause muna yung pag-charge, pag-start ng bagong session at mga timer. Dapat kaya ng backup power na patakbuhin yung controls, reader, display at mga lock nang at least isang oras para makakuha pa rin ng phone. Pagbalik ng kuryente, ituloy yung natitirang charging time at i-update yung pickup time. Hindi dapat kusang bumukas ang kahit anong pinto pag nawalan ng kuryente.

Kahit ubos na yung backup power, dapat kayang buksan ng staff nang mano-mano yung isang locker na pinili nila. Staff lang ang dapat may access dito. Naka-lock pa rin dapat yung iba. Pumili ng lock na puwedeng i-check kung kumagat na at may instructions kung paano ito buksan nang walang kuryente. I-test kung kaya itong buksan ng staff pag sarado yung pinto at nasa actual na puwesto na yung cabinet. Ihiwalay yung mga piyesang direktang nakakabit sa linya ng kuryente sa mga bahaging inaabot ng users at ng magse-service ng cabinet.

Pag nag-restart, dapat alam pa rin ng system kung kanino naka-assign yung mga locker na may laman. Kung may binuksan nang mano-mano habang walang power, i-record kung kanino napunta yung mga phone. Bago ipagamit ulit yung locker, i-check muna ng staff kung tugma yung record sa nangyari.

Kasama pa rin sa design yung hiwalay at protektadong space para sa equipment, electrical protection, maayos na daloy ng hangin at proteksyon sa overheating. Dapat kaya ng power supply at mga safety device yung load ng cabinet na may 12 charging port. I-test muna bago ipagamit sa mga sasali sa trial.

## Anong data ang ise-save at kailan buburahin?

Habang active yung session, naka-save sa reader yung fingerprint template. Ito yung data na ginagamit pang-check kung match yung daliri sa susunod na scan. Sa ESP32 naman naka-save yung status ng session at kung aling slot ng fingerprint template ang naka-link sa bawat locker. Gamitin yung storage na hindi nabubura kahit mawalan ng power.

Burahin yung template pag tapos na yung session. Ganoon din pag nailipat na sa staff yung mga phone at na-record na yung paglipat. Huwag gawing routine sa pagsara ng center yung pagbura ng lahat ng fingerprint. Kung naputol yung pag-delete, huwag munang ipagamit yung locker hanggang ma-check at maayos ng station yung record.

Mag-save ng hiwalay na incident log na may limit kung gaano katagal itatago. Isama yung reference para malaman kung sino yung nag-register, locker number, petsa at oras, mga attempt at actual na pagbukas ng locker, at kung ano yung naging resulta. Huwag isama ang kahit anong fingerprint data. Makakatulong yung log sa investigation pero hindi nito mapapatunayan kung sino ang nagnakaw.

Bago tayo mangolekta sa center ng info na puwedeng gamitin para makilala ang isang tao, i-confirm muna kung anong ID o reference ang gagamitin, sino ang puwedeng mag-review, gaano katagal ise-save yung records, paano itatabi yung records pag may incident at ano ang sasabihin sa users tungkol sa data na kukunin.

## Ano ang ite-test at ipapakita sa defense?

| Test | Ano ang kailangan nating ipakita o i-record? |
| --- | --- |
| Isang locker muna | Ipakitang kasya at sabay na maikakabit yung dalawang phone kahit parehong may case. I-check kung abot yung mga kailangan kahit nakaupo. Ipakitang kayang malaman ng system kung nakasara lang yung pinto o naka-lock na talaga. Tanggalin lahat ng power, pati backup, tapos buksan yung saradong locker mula sa side ng staff. |
| Demo ng anim na locker | I-demo lahat ng anim na pinto at 12 port. Kahit sabay-sabay gumamit yung mga pamilya, sariling locker lang dapat ang mabubuksan ng bawat nag-register. Pag deleted na yung fingerprint template, pa-scan ulit sa dating gumamit. Dapat hindi na niya mabubuksan yung locker. |
| Timer at mga posibleng problema | Subukan yung pagkuha ng isang phone at yung dalawang pindot sa green para sa final pickup. I-test yung alerts pag naiwang bukas o biglang bumukas yung pinto. Subukan din kung ano ang mangyayari pag ayaw mag-lock, ubos na ang oras o kailangang ilipat yung mga phone dahil late na yung kukuha. I-demo yung pag-check ng staff bago tumulong sa pickup at yung confirmation bago buksan lahat sa emergency. I-record yung actual na oras at bawat pagbabago sa status ng system. |
| Power at connection | Patayin yung main power habang may nagcha-charge. Pagbalik ng power, i-check kung tama yung natitirang oras pag tumakbo ulit yung timer. Pag isang oras nang naka-backup power, subukan ang pickup sa lahat ng anim na locker na may laman. I-disconnect yung phone ng help desk. I-demo yung pickup at alarm sa station pati yung mangyayari pag connected na ulit. Pagkatapos ng full restart, i-check kung tama pa rin yung locker ng bawat pamilya. |
| Gaano kadaling gamitin? Gaano karami ang trabaho ng staff? | Gawin yung parehong trial sa charging table na may bantay at sa prototype. Sa registration, pagbabantay at pickup, hiwa-hiwalay na i-record kung ilang minuto ang ginugol ng staff at ilang beses silang tumulong. Tingnan kung kaya ng user ang normal na pickup nang mag-isa. Ihiwalay sa report yung tests na may problema o ibang sitwasyon. Ipasubok sa first-time users yung instructions sa dalawang wika at yung pag-check kung walang naiwan pag kinuha na yung dalawang phone. |
| Report | I-report kung sino ang nakabukas at sino ang hindi, gaano karaming charge ang naibigay habang may mga phone na nakakabit, ilang minuto ang trabaho ng staff at ano yung limits ng test. Hindi natin masasabi sa drill lang kung gaano nagbago ang dalas ng nakawan sa totoong buhay. |

Nasa [mga tanong para sa barangay](barangay-follow-ups-tl.md) yung mga kailangan pa nating linawin. Gamitin yung actual na sukat at resulta ng test sa unang locker para makapili ng size ng cabinet, mga piyesa at battery capacity. Bago mag-evaluate, pag-usapan muna kung sino ang sasali sa drill at paano natin ikukumpara yung dalawang setup.

## Saan galing yung design?

Ginamit natin yung unang kopya ng mga sagot sa survey na binigay ng team, Quezon City University, *RESQCHARGE Survey Responses*, Bahagi II–VII. Galing din sa team yung unang design, *BantayCharge v2 — Simple Process and Components*, pp. 1–2. RESQCHARGE muna yung tawag natin sa project sa version na ito.
