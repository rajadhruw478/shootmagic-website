(function () {
  "use strict";

  const languages = [
    { code: "en", label: "English", name: "English" },
    { code: "hinglish", label: "Hinglish", name: "Hinglish" },
    { code: "hi", label: "हिन्दी", name: "Hindi" },
    { code: "bn", label: "বাংলা", name: "Bengali" },
    { code: "gu", label: "ગુજરાતી", name: "Gujarati" },
    { code: "ur", label: "اردو", name: "Urdu" },
    { code: "mr", label: "मराठी", name: "Marathi" },
    { code: "te", label: "తెలుగు", name: "Telugu" },
    { code: "ta", label: "தமிழ்", name: "Tamil" },
    { code: "ml", label: "മലയാളം", name: "Malayalam" },
    { code: "kn", label: "ಕನ್ನಡ", name: "Kannada" },
    { code: "pa", label: "ਪੰਜਾਬੀ", name: "Punjabi" }
  ];

  // Curated, natural Hinglish translations (no Google Translate needed for Hinglish).
  // Navigation, brand titles, buttons, plan names, and numbers stay in clean English.
  const hinglishMap = {
    // Index & shared banners
    "Create wedding albums.": "Wedding albums banayein.",
    "Faster and smarter.": "Aur bhi fast aur smart tarike se.",
    "Build polished albums faster with AI Auto Album, One Click Album and Change Design—tools designed to work seamlessly with Adobe Photoshop.": "AI Auto Album, One Click Album aur Change Design ke saath shandaar albums tez banayein — ye tools Adobe Photoshop ke saath bilkul smoothly kaam karte hain.",
    "Wedding albums,": "Wedding albums,",
    "brought to life.": "ab aur bhi zinda aur interactive.",
    "Turn album pages into a cinematic 3D flipbook. Share private or live albums with clients through a simple link, on any screen.": "Album pages ko ek cinematic 3D flipbook mein badlein. Clients ke saath private ya live album ek simple link se share karein, kisi bhi screen par.",
    "FOR PHOTOGRAPHERS & ALBUM DESIGNERS": "PHOTOGRAPHERS AUR ALBUM DESIGNERS KE LIYE",
    "Beautiful albums.": "Khoobsurat albums.",
    "Smarter workflow.": "Smart aur aasaan workflow.",
    "Meet": "Miliye",
    "—your Photoshop album workflow, brought together in one Windows application.": "se — aapka poora Photoshop album workflow, ab ek hi Windows application mein.",
    "Built for your everyday album work": "Aapke roz ke album work ke liye banaya gaya",
    "MADE FOR BEAUTIFUL STORIES": "KHOOBSURAT KAHANIYON KE LIYE",
    "Every album.": "Har album.",
    "A new story.": "Ek nayi kahani.",
    "Bring your photos, choose a design and refine the details. Keep your creative choices at the centre of your workflow.": "Apni photos add karein, ek design choose karein aur final details set karein. Apne workflow mein apni creativity ko sabse aage rakhein.",
    "Explore the workflow with feature highlights and enlarged detail panels.": "Feature highlights aur clear detail panels ke saath poore workflow ko samjhein.",
    "Every detail, in focus.": "Har detail, bilkul clear.",
    "Auto Album Wizard — event selection and photos per spread": "Auto Album Wizard — event selection aur har spread par photos ki setting",
    "Special Pages — design selection and text / logo personalization": "Special Pages — design selection aur text / logo customization",
    "Create PDF — quality and watermark options": "Create PDF — quality aur watermark options",
    "Illustrated feature presentations based on the software screenshots. View original screens in the Screenshots tab.": "Software screenshots par based feature presentations. Original screens dekhne ke liye Screenshots tab open karein.",
    "EXPLORE THE POSSIBILITIES": "NAYE FEATURES DEKHEIN",
    "Tools that work together.": "Aise tools jo saath milkar kaam karte hain.",
    "Discover the album workflow, one feature at a time.": "Ek-ek karke poore album workflow ko samjhein.",
    "Choose the sequence.": "Sequence select karein.",
    "Create the story.": "Kahani taiyar karein.",
    "Build album pages from your photo selection and compatible PSD layouts. Set events and photos per spread in the Auto Album Wizard.": "Apni selected photos aur matching PSD layouts se album pages banayein. Auto Album Wizard mein events aur per-spread photos set karein.",
    "Event-based template selection": "Event ke hisaab se template selection",
    "Photos per spread controls": "Har spread par photos set karne ka control",
    "One page.": "Ek page.",
    "Your creative choice.": "Aapki creative choice.",
    "Place selected photos into a compatible design, then explore another matching layout with Change Design.": "Selected photos ko matching design mein lagayein, aur pasand na aane par Change Design se turant doosra layout try karein.",
    "Selected photo placement": "Selected photos ka aasaan placement",
    "Editable Photoshop pages": "Editable Photoshop pages",
    "Change Design workflow": "Change Design workflow",
    "Make the opening": "Album ki shuruat banayein",
    "unforgettable.": "ekdum yaadgaar.",
    "Choose designs for covers, first and last pages, bridal and couple pages. Personalize text and logo options.": "Covers, first/last pages, bridal aur couple pages ke liye designs chunein. Text aur logo apne hisaab se personalize karein.",
    "Front and back covers": "Front aur back covers",
    "Bridal and Couple DM pages": "Bridal aur Couple DM pages",
    "Text and logo personalization": "Text aur logo customization",
    "Prepare the preview.": "Preview taiyar karein.",
    "Share the album.": "Album share karein.",
    "Arrange album pages and choose PDF quality. Apply text or logo watermarks for your customer previews.": "Album pages ko arrange karein aur PDF quality select karein. Customer previews ke liye text ya logo watermark lagayein.",
    "Page order controls": "Page order set karne ke controls",
    "Quality selection": "Quality select karne ka option",
    "Text and logo watermarks": "Text aur logo watermarks",
    "ONE CONNECTED WORKFLOW": "EK CONNECTED WORKFLOW",
    "Your album tools.": "Aapke saare album tools.",
    "In one place.": "Ab ek hi jagah par.",
    "Spend more time on your design choices and less on repeated placement steps.": "Baar-baar photos set karne mein time waste na karein — apni creativity aur design par zyada focus karein.",
    "Select photos, choose your album settings and let Sequence Mode build pages using matching PSD layouts.": "Photos select karein, album settings set karein aur Sequence Mode ko matching PSD layouts ke saath pages banane dein.",
    "Select photos and double-click a template to fill its photo placeholders. Use Change Design to try another matching layout.": "Photos select karke template par double-click karein — photos apne aap place ho jayengi. Doosra layout dekhne ke liye Change Design use karein.",
    "Create front and back covers, first and last pages, Couple DM and Bridal pages in a dedicated workflow.": "Dedicated Special Pages workflow se front/back covers, first/last pages, Couple DM aur Bridal pages aasaani se banayein.",
    "Browse PSD designs by size and category. Work with 12×36 and 14×40 layouts, including supported adaptive designs.": "Size aur category ke hisaab se PSD designs browse karein. 12×36 aur 14×40 layouts (adaptive designs ke saath) par kaam karein.",
    "Arrange JPG or PSD pages, choose quality and add a text or logo watermark for customer previews.": "JPG ya PSD pages ko arrange karein, quality chunein aur customer preview ke liye text ya logo watermark add karein.",
    "Browse backgrounds, masks and clipart. Track selected and used photos while preparing your album.": "Backgrounds, masks aur clipart browse karein. Album banate waqt kaun-si photo select ya use ho chuki hai, wo track karein.",
    "FROM PHOTOS TO FINISHED PAGES": "PHOTOS SE FINAL PAGES TAK",
    "A familiar Photoshop workflow.": "Jaana-pehchana Photoshop workflow.",
    "A simpler way to work.": "Kaam karne ka aur bhi aasaan tarika.",
    "Keep editable PSD output and prepare JPG pages for delivery. Choose designs, review the result and make your finishing touches in Photoshop.": "Editable PSD output save karein aur delivery ke liye JPG pages taiyar karein. Design chunein, result dekhein aur Photoshop mein final finishing karein.",
    "Ask for a software demo": "Software demo ke liye poochein",
    "Add your photos": "Apni photos add karein",
    "Choose the photo folder, review selections and set your album size.": "Photo folder select karein, photos check karein aur apna album size set karein.",
    "Choose your workflow": "Apna workflow chunein",
    "Use Auto Album for a sequence or One Click to work page by page.": "Sequence ke liye Auto Album use karein ya page-by-page kaam karne ke liye One Click.",
    "Review and deliver": "Check karein aur deliver karein",
    "Check your pages in Photoshop, save PSD/JPG output and prepare a PDF preview.": "Photoshop mein pages check karein, PSD/JPG save karein aur PDF preview taiyar karein.",
    "CUSTOMER FEEDBACK": "CUSTOMER FEEDBACK",
    "Studio experiences.": "Studios ke experiences.",
    "Suggested review wording · awaiting each person’s confirmation.": "Suggested review wording · confirmation ke baad final honge.",
    "The workflow is easy to follow, with templates and PDF preview tools in one place. It is a practical way to organise album design work.": "Iska workflow samajhna bahut aasaan hai, templates aur PDF preview tools ek hi jagah mil jaate hain. Album design work ko organised rakhne ka practical tarika hai.",
    "Tools for your creative studio.": "Aapke creative studio ke liye smart tools.",
    "Explore our software, compare offers and find the right tool for your workflow.": "Hamare softwares dekhein, offers compare karein aur apne kaam ke liye sahi tool chunein.",
    "Auto Album, One Click, Special Pages, 5000+ creative assets, 150 GB+ templates and PDF Create.": "Auto Album, One Click, Special Pages, 5000+ creative assets, 150 GB+ templates aur PDF Create sab kuch ek saath.",
    "Prepare photo album PDFs for a convenient preview and sharing workflow. Ask for setup and supported options.": "Photo album PDFs jaldi aur aasaani se preview aur share karne ke liye taiyar karein. Setup aur options ke liye poochein.",
    "Explore AI-assisted photo tools for your editing workflow. Contact the team for available features and system requirements.": "Apni photo editing workflow ke liye AI tools dekhein. Features aur system requirements ke liye team se contact karein.",
    "Choose the number of PCs and license duration for your editing setup.": "Apne editing setup ke hisaab se PC count aur license duration chunein.",
    "Album automation, creative packs and PDF Create in one workflow.": "Album automation, creative packs aur PDF Create ab ek hi workflow mein.",
    "Start with one editing workstation for one year.": "Ek editing PC ke saath 1 saal ke liye shuru karein.",
    "Keep your single workstation licensed for two years.": "Apne ek workstation ko 2 saal ke liye license karein.",
    "Equip two studio workstations for one year.": "Apne 2 studio PCs ke liye 1 saal ka license lein.",
    "Plan ahead with two workstations for two years.": "2 PCs ke liye 2 saal ka long-term plan chunein.",
    "Updates every 1–3 months": "Har 1–3 mahine mein naye updates",
    "Backgrounds, masks, clipart and overlays in one creative collection.": "Ek hi creative collection mein backgrounds, masks, clipart aur overlays.",
    "Build layered album designs and add finishing touches to each spread.": "Layered album designs banayein aur har spread ko perfect finishing dein.",
    "Explore a large template collection for your album workflow.": "Apne album work ke liye templates ka bada collection dekhein.",
    "Choose a starting design, place your photos and personalise the layout.": "Ek design chunein, photos lagayein aur layout ko apne hisaab se customize karein.",
    "Regular pack updates": "Regular pack updates",
    "Assets and template updates every 1–3 months.": "Har 1–3 mahine mein naye assets aur templates ke updates.",
    "Keep your design collection fresh with new creative options.": "Naye creative options ke saath apna design collection hamesha fresh rakhein.",
    "Create an album PDF for preview and sharing.": "Preview aur sharing ke liye album PDF banayein.",
    "Arrange page order and use quality / watermark options in the PDF workflow.": "PDF workflow mein page order set karein aur quality / watermark options use karein.",
    "Adobe Photoshop is required separately. Confirm compatibility, pack delivery and update access for your chosen license on WhatsApp. Discount percentages are rounded from the displayed MRP.": "Adobe Photoshop alag se zaroori hai. Purchase se pehle WhatsApp par apne setup ki compatibility, pack delivery aur update access confirm kar lein. Discount % MRP ke hisaab se rounded hai.",
    "YOUR QUESTIONS, ANSWERED": "AAPKE SAWALON KE JAWAAB",
    "Before you get started.": "Shuru karne se pehle jaankari.",
    "What do I need to use Album Maxx?": "Album Maxx use karne ke liye kya chahiye?",
    "Album Maxx is a Windows desktop application that works with Adobe Photoshop. Photoshop is required separately. Ask us to confirm support for your installed Photoshop version before purchasing.": "Album Maxx ek Windows desktop software hai jo Adobe Photoshop ke saath kaam karta hai. Photoshop alag se hona zaroori hai. Kharidne se pehle apna Photoshop version team se confirm kar lein.",
    "Can I try it before buying?": "Kya kharidne se pehle trial mil sakta hai?",
    "Yes—use Request Trial to enquire about for the current trial setup and its limits. Test it with your Photoshop version and your PSD templates before choosing a plan.": "Haan — Request Trial par click karke trial setup aur limits ki jaankari le sakte hain. Plan lene se pehle apne Photoshop aur PSD templates par test kar lein.",
    "Can I use my own PSD templates?": "Kya main apne khud ke PSD templates use kar sakta hoon?",
    "Compatible PSD templates use normal pixel photo placeholders named H1, H2… for horizontal photos and V1, V2… for vertical photos. Photo placement uses clipping masks. Contact us if your templates need preparation.": "Compatible PSD templates mein horizontal photos ke liye H1, H2… aur vertical photos ke liye V1, V2… naam ke pixel placeholders use hote hain. Agar aapke templates ready karne hon to team se contact karein.",
    "Which album sizes can I use?": "Kaun-kaun se album sizes use kar sakte hain?",
    "The workflow supports 12×36 and 14×40 template categories. Adaptive 12×36 designs can be used in the supported 14×40 workflow. Use your own matching templates or ask about available packs.": "Isme 12×36 aur 14×40 dono album sizes support hote hain. Adaptive 12×36 designs ko 14×40 workflow mein bhi use kar sakte hain.",
    "Are Photoshop and template packs included?": "Kya Photoshop aur template packs saath milte hain?",
    "Photoshop is not included. Ask for the exact template and asset packs included with your chosen offer; pack availability and license terms are confirmed before purchase.": "Photoshop saath mein nahi aata. Aapke plan ke saath kaun-se template aur asset packs milenge, ye purchase se pehle team se confirm kar lein.",
    "How do purchase and activation work?": "Purchase aur activation kaise hota hai?",
    "Choose a plan and send a purchase enquiry once our contact details are updated. We confirm the price, payment instructions and license terms, then provide setup and activation details. This website does not collect payments or issue licenses automatically.": "Apna plan chunein aur WhatsApp/Contact se enquiry bhejein. Team price, payment details aur license terms confirm karke aapko setup aur activation details degi.",
    "Does this website accept payments?": "Kya is website par direct payment hota hai?",
    "No. The public website does not collect payment details or process Album Maxx purchases. Product purchases are arranged through the listed contact channels; MotionBook account and plan activity happens in its separate web application.": "Nahi. Ye website direct payment collect nahi karti. Album Maxx ke purchases WhatsApp/contact se hote hain, aur MotionBook ke plans uske web app par chalte hain.",
    "What information is sent through the email form?": "Email form se kya information bheji jaati hai?",
    "Your name, email address, product selection and message are sent to info@shootmagic.in so the team can reply. See the": "Aapka naam, email, selected product aur message info@shootmagic.in par bheja jaata hai taaki team reply kar sake. Zyada jaankari ke liye dekhein",
    "for details about website data and service providers.": "website data aur service providers ki details ke liye.",
    "Do I need internet to use Album Maxx?": "Kya Album Maxx chalane ke liye internet chahiye?",
    "Internet access is needed to obtain the official setup and template or asset packs. Ask Shootmagic about activation and update requirements for your specific license.": "Official setup aur template/asset packs download karne ke liye internet chahiye hota hai. Apne license ke activation aur update rules ke liye team se pooch lein.",
    "Need a little guidance?": "Thodi madad chahiye?",
    "Tell us about your Photoshop version, templates and editing setup. We can help you choose the right workflow.": "Apne Photoshop version, templates aur setup ke baare mein batayein — hum sahi workflow chunne mein aapki madad karenge.",
    "Contact Shootmagic": "Shootmagic se Contact Karein",
    "LET’S TALK ALBUMS": "CHALIYE ALBUMS PAR BAAT KAREIN",
    "Ready to see Album Maxx": "Kya aap Album Maxx ko apne workflow",
    "in your workflow?": "mein dekhne ke liye ready hain?",
    "Ask for a trial, a demo or help choosing your license.": "Trial, demo ya sahi license chunne ke liye aaj hi poochein.",
    "Enquire Now": "Abhi Poochein",
    "Sales & software enquiries": "Sales aur software enquiries",
    "Album designing software for Windows & Photoshop.": "Windows aur Photoshop ke liye album designing software.",
    "Chat with Shootmagic": "Shootmagic se Chat Karein",

    // Album Maxx page
    "MERRY CHRISTMAS · FOR WEDDING ALBUM DESIGNERS & PHOTOGRAPHERS": "MERRY CHRISTMAS · WEDDING ALBUM DESIGNERS AUR PHOTOGRAPHERS KE LIYE",
    "Fast, easy-to-use software built to design complete wedding albums in minutes—working seamlessly inside Adobe Photoshop.": "Fast aur easy-to-use software jo aapke poore wedding album ko kuch hi minutes mein design karne ke liye bana hai — Adobe Photoshop ke saath bilkul smoothly kaam karta hai.",
    "1 PC / 1 Year License · Limited Festive Deal": "1 PC / 1 Year License · Limited Christmas Deal",
    "Works with Adobe Photoshop · Photoshop license sold separately": "Adobe Photoshop ke saath kaam karta hai · Photoshop license alag se zaroori hai",
    "Your photos. Your designs.": "Aapki photos. Aapke designs.",
    "A simpler album workflow.": "Album banane ka sabse aasaan tarika.",
    "Auto Album Wizard with sequence workflow": "Sequence workflow ke saath Auto Album Wizard",
    "One Click photo placement and Change Design": "One Click photo placement aur Change Design",
    "Front / Back Cover, First / Last Page, Couple DM and Bridal tools": "Front / Back Cover, First / Last Page, Couple DM aur Bridal tools",
    "12×36 and 14×40 template browsing": "12×36 aur 14×40 templates browsing",
    "Background, mask and clipart browsing": "Background, mask aur clipart browsing",
    "Used photo tracking and PSD / JPG output": "Used photo tracking aur PSD / JPG output",
    "PDF page ordering and watermark tools": "PDF page ordering aur watermark tools",
    "Choose a compatible album design, add your photographs and personalise your pages in Photoshop.": "Ek matching album design chunein, apni photos add karein aur Photoshop mein pages ko apne hisaab se finalize karein.",
    "Choose your license": "Apna license chunein",
    "Compare plans and included packs": "Plans aur included packs compare karein",
    "Understand the workflow, prepare your computer and get started with the official setup.": "Poore workflow ko samjhein, apna PC ready karein aur official setup ke saath shuru karein.",
    "Turn a selected photo collection into an organised album workflow.": "Apne selected photos ke collection ko ek organised album workflow mein badlein.",
    "Scan your images, use horizontal / vertical analysis, choose templates and prepare album pages through Photoshop.": "Images scan karein, horizontal/vertical check karein, templates chunein aur Photoshop mein pages taiyar karein.",
    "Sequence Mode helps you follow the photo order while you review the design choices.": "Sequence Mode design select karte waqt aapke photos ka order maintain rakhne mein madad karta hai.",
    "Select your photos and choose a compatible template to place them in Photoshop.": "Apni photos chunein aur unhe Photoshop mein place karne ke liye compatible template select karein.",
    "Change Design lets you explore another PSD with the same photo layout.": "Change Design se aap unhi photos ke saath turant doosra PSD design try kar sakte hain.",
    "Keep the creative finishing touches in Photoshop before delivery.": "Client ko dene se pehle Photoshop mein final creative finishing karein.",
    "Create front and back covers, first and last pages, Couple DM and Bridal pages through the dedicated Special Pages workflow.": "Dedicated Special Pages workflow se front/back covers, first/last pages, Couple DM aur Bridal pages banayein.",
    "Select a design and photos, then personalise text and logo options.": "Design aur photos select karein, phir text aur logo apne hisaab se set karein.",
    "Explore 150 GB+ templates and over 5000 background, mask, clipart and overlay assets.": "150 GB+ templates aur 5000+ background, mask, clipart aur overlay assets explore karein.",
    "The template workflow includes 12×36 and 14×40 album sizes.": "Template workflow mein 12×36 aur 14×40 dono album sizes shamil hain.",
    "Creative pack updates are planned every 1–3 months; confirm included packs and delivery access for your license.": "Har 1–3 mahine mein naye creative pack updates aate hain; apne license ke saath milne wale packs team se confirm kar lein.",
    "Keep track of selected and used images as you work.": "Kaam karte waqt track rakhein ki kaun-si photos select aur use ho chuki hain.",
    "Save editable PSD pages and export JPG output, then review the completed album before printing.": "Editable PSD pages save karein aur JPG export karein, phir print se pehle poora album check kar lein.",
    "Photoshop remains the workspace for final adjustments.": "Final adjustments ke liye Photoshop hi aapka main workspace rehta hai.",
    "Prepare an album preview from your pages.": "Apne pages se jaldi album preview taiyar karein.",
    "Arrange page order, choose output quality and use supported text or logo watermark options before sharing a PDF with your customer.": "Customer ko PDF bhejne se pehle page order set karein, quality chunein aur text ya logo watermark lagayein.",
    "BEFORE YOU INSTALL": "INSTALL KARNE SE PEHLE",
    "System Requirements": "System Requirements",
    "Compatibility guidance for this product. Confirm your exact setup with Shootmagic before purchase.": "Is software ke liye zaroori PC compatibility jaankari. Kharidne se pehle team se confirm zaroor karein.",
    "Windows 10 and Windows 11.": "Windows 10 aur Windows 11.",
    "Adobe Photoshop CS3–CS6 and all CC versions supported, as specified by Shootmagic. The latest CC version is preferred for best compatibility and features. Photoshop is required separately.": "Adobe Photoshop CS3–CS6 aur sabhi CC versions supported hain. Best performance aur features ke liye latest CC version recommended hai (Photoshop alag se zaroori hai).",
    "Use a workstation suitable for your Photoshop version and album PSD sizes. Keep space for the software, selected template packs, photo originals and exported PSD/JPG files. The full template collection is 150 GB+.": "Apne Photoshop version aur PSD sizes ke hisaab se achha PC use karein. Software, template packs, original photos aur exported PSD/JPG ke liye enough storage rakhein (poora template collection 150 GB+ hai).",
    "Internet access is needed to obtain setup and packs. Contact the team for license activation requirements and update delivery.": "Setup aur packs lene ke liye internet zaroori hai. License activation aur updates ke liye team se contact karein.",
    "GETTING STARTED": "SHURU KAISE KAREIN",
    "Installation Procedure": "Installation Process",
    "Send your chosen PC / duration plan and Photoshop version to Shootmagic on WhatsApp.": "Apna chosen PC / duration plan aur Photoshop version Shootmagic ko WhatsApp par bhejein.",
    "Obtain the official setup, activation instructions and the asset / template pack links from the team.": "Team se official setup, activation steps aur asset / template pack ke links lein.",
    "Install the software using the supplied Windows installer. Choose a writable location for downloaded templates and creative packs.": "Diye gaye Windows installer se software install karein, aur templates/creative packs ke liye ek sahi drive location chunein.",
    "Complete activation or the available trial process, then choose your Photoshop version at launch.": "Activation ya trial process complete karein, phir software launch par apna Photoshop version select karein.",
    "Select your template and output folders in the software. Add photos and test one compatible template before starting a full album.": "Software mein template aur output folders set karein. Photos add karke pehle ek template par test karein.",
    "Create a small test album, check the PSD/JPG output and PDF preview, and keep your original photos backed up.": "Ek chhota test album banakar PSD/JPG output aur PDF preview check karein, aur original photos ka backup rakhein.",
    "Get Setup & Installation Help": "Setup aur Installation Help Lein",

    // MotionBook page
    "MERRY CHRISTMAS · DIGITAL WEDDING ALBUMS": "MERRY CHRISTMAS · DIGITAL WEDDING ALBUMS",
    "Every page": "Har page mein",
    "holds a": "basta hai ek",
    "promise.": "khoobsurat vaada.",
    "Create & deliver stunning 3D Digital Wedding Album Flipbooks to your clients for lifetime—built for photographers and labs to shine on every screen.": "Apne clients ke liye shaandaar 3D Digital Wedding Album Flipbooks banayein aur lifetime ke liye deliver karein — photographers aur labs dono ke liye har screen par perfect.",
    "Lifetime Client Flipbooks · Instant Share Link": "Lifetime Client Flipbooks · Instant Share Link",
    "Give clients a Digital Wedding Album Flipbook for lifetime · Desktop & Mobile": "Clients ko lifetime ke liye Digital Wedding Album Flipbook dein · Desktop aur Mobile dono par",
    "FOR PHOTOGRAPHERS & LABS": "PHOTOGRAPHERS AUR LABS KE LIYE",
    "A beautiful album experience,": "Ek khoobsurat album experience,",
    "from studio to screen.": "studio se seedha har screen tak.",
    "Create client albums in your workspace, publish them privately or live, and share a memorable viewing experience.": "Apne workspace mein client albums banayein, unhe private ya live publish karein aur ek yaadgaar viewing experience share karein.",
    "Upload album pages and organise client projects inside your private studio workspace.": "Album pages upload karein aur apne private studio workspace mein client projects manage karein.",
    "Present the album with a natural page-turning experience designed for desktop and mobile viewers.": "Desktop aur mobile viewers ke liye real page-turning effect ke saath album present karein.",
    "Control publication status and deliver the right experience to your client or audience.": "Album ko private rakhna hai ya live — poora control aapke paas rehta hai.",
    "Share your finished digital album as a convenient link without sending bulky album files.": "Badi files bhejne ke bajay apna digital album ek aasaan link se turant share karein.",
    "Organise multiple clients and run coordinated album production from a single studio dashboard.": "Ek hi studio dashboard se kai clients aur album production aasaani se manage karein.",
    "Keep working access, published albums and project status easy to review from your dashboard.": "Dashboard se working access, published albums aur project status aasaani se check karein.",
    "SIMPLE, FLEXIBLE PLANS": "SIMPLE AUR FLEXIBLE PLANS",
    "Pay for the way": "Apne kaam ke hisaab se",
    "you publish.": "sahi plan chunein.",
    "Choose a plan for your photography studio or recharge coins for lab publishing. No hidden fees — the coin rate drops as you buy more.": "Apne photography studio ke liye plan chunein ya lab publishing ke liye coins recharge karein. Koi hidden charge nahi — jitne zyada coins, utna kam rate.",
    "Free trial — 3 free coins for 7 days": "Free trial — 7 din ke liye 3 free coins",
    "50 credits per month — create & deliver Digital Wedding Album flipbooks to your clients for lifetime.": "Har mahine 50 credits — apne clients ko lifetime ke liye Digital Wedding Album flipbooks banakar dein.",
    "50 monthly credits included": "Har mahine 50 credits included",
    "Lifetime client Digital Flipbook access": "Clients ke liye lifetime Digital Flipbook access",
    "Branded flipbook QR codes": "Branded flipbook QR codes",
    "Client reviews & engagement": "Client reviews aur engagement",
    "999 credits per year (effectively unlimited) — deliver Digital Wedding Album flipbooks for lifetime.": "Saal ke 999 credits (lagbhag unlimited) — clients ko lifetime ke liye Digital Wedding Album flipbooks dein.",
    "Publish unlimited albums*": "Unlimited albums publish karein*",
    "Add studio assistants & priority support": "Studio assistants add karein aur priority support paayein",
    "* Unlimited publishing is subject to MotionBook fair-use terms and conditions.": "* Unlimited publishing MotionBook ke fair-use terms aur conditions ke hisaab se hai.",
    "Free trial — 3 free coins for 7 days · Photographer ad included in all tiers": "Free trial — 7 din ke liye 3 free coins · Sabhi tiers mein Photographer ad included hai",
    "GST-inclusive totals are rounded to the nearest rupee. Coin rates and applicable tax invoice details are confirmed in MotionBook at purchase.": "GST ke saath total nearest rupee mein rounded hai. Purchase ke waqt MotionBook mein exact rate aur tax invoice details dikhti hain.",
    "YOUR SIMPLE WORKFLOW": "AAPKA SIMPLE WORKFLOW",
    "From album pages": "Album pages se",
    "to a live experience.": "ek live experience tak.",
    "Create an album": "Ek album banayein",
    "Add the client, album name and project details.": "Client, album ka naam aur project details add karein.",
    "Upload page images": "Page images upload karein",
    "Prepare and add your album artwork in a clean studio workspace.": "Saaf studio workspace mein apna album artwork add karein.",
    "Preview & publish": "Preview aur publish karein",
    "Review the 3D presentation, set privacy and share the album.": "3D presentation check karein, privacy set karein aur album share karein.",
    "OPEN YOUR STUDIO": "APNA STUDIO KHOLEIN",
    "Make every album": "Har album ko aisa banayein",
    "worth turning the page for.": "jiska har page palatne ka mann kare.",

    // Updated sizes, license showcase, FAQ & Indian studio copy
    "Complete Indian Wedding Albums.": "Poore Indian Wedding Albums.",
    "Designed Inside Photoshop.": "Seedha Photoshop ke Andar Design Karein.",
    "Every plan includes all software tools, 150 GB+ PSD templates, 5000+ creative assets & regular pack updates.": "Har plan mein saare software tools, 150 GB+ PSD templates, 5000+ creative assets aur regular updates milte hain.",
    "Compare full plans and included packs": "Saare plans aur packs compare karein",
    "Simply select your client photos, pick a sheet size, and finalize every page directly inside Adobe Photoshop.": "Bas client ki photos select karein, sheet size chunein aur Adobe Photoshop ke andar har page finalize karein.",
    "Sheet Sizes:": "Sheet Sizes:",
    "1 PC · 1 Year Validity": "1 PC · 1 Year Validity",
    "1 PC · 2 Years Validity": "1 PC · 2 Years Validity",
    "2 PCs · 1 Year Validity": "2 PCs · 1 Year Validity",
    "2 PCs · 2 Years Validity": "2 PCs · 2 Years Validity",
    "Best Value": "Best Value",
    "COMPLETE SOFTWARE GUIDE": "POORA SOFTWARE GUIDE",
    "Easy-to-understand guide to features, supported sheet sizes, PC setup and activation.": "Features, supported sheet sizes, PC setup aur activation ka aasaan guide.",
    "Easy Installation & Activation Steps": "Aasaan Installation aur Activation Steps",
    "Browse ready PSD templates for 12×24, 12×30, 12×36, 14×40, 17×24 and 18×24 wedding album sheet sizes.": "12×24, 12×30, 12×36, 14×40, 17×24 aur 18×24 wedding album sheet sizes ke liye ready PSD templates browse karein.",
    "Browse ready PSD templates for 12×24, 12×30, 12×36, 14×40, 17×24 and 18×24 Indian wedding album sheet sizes.": "12×24, 12×30, 12×36, 14×40, 17×24 aur 18×24 Indian wedding album sheet sizes ke liye ready PSD templates browse karein.",
    "Ready PSD album templates for 12×24, 12×30, 12×36, 14×40, 17×24 and 18×24 spreads.": "12×24, 12×30, 12×36, 14×40, 17×24 aur 18×24 spreads ke liye ready PSD album templates.",
    "Pick any layout, fill your client photos and customize inside Photoshop.": "Koi bhi layout chunein, apni client photos fill karein aur Photoshop ke andar customize karein.",
    "License for one editing PC for 1 full year — best for solo designers.": "Ek editing PC ke liye 1 poore saal ka license — solo designers ke liye best.",
    "Long-term 2-year license for one PC with regular creative updates.": "Ek PC ke liye 2 saal ka long-term license, regular creative updates ke saath.",
    "Run Album Maxx on two studio computers for 1 full year.": "Apne 2 studio computers par 1 poore saal tak Album Maxx chalayein.",
    "Best value 2-year plan for two studio PCs with max savings.": "Sabse zyada bachat wala 2 saal ka plan, 2 studio PCs ke liye.",
    "Auto Album, One Click, Special Pages, 5000+ creative assets, 150 GB+ templates (12×24, 12×30, 12×36, 14×40, 17×24 & 18×24) and PDF Create.": "Auto Album, One Click, Special Pages, 5000+ creative assets, 150 GB+ templates (12×24, 12×30, 12×36, 14×40, 17×24 & 18×24) aur PDF Create sab ek saath.",
    "Convert JPG or PSD album sheets into fast WhatsApp & print-ready PDF previews with custom page order and watermark.": "JPG ya PSD album sheets ko WhatsApp aur print-ready PDF preview mein badlein, custom page order aur watermark ke saath.",
    "Convert JPG or PSD wedding album sheets into clean WhatsApp-ready client approval PDFs with custom page sequence and studio watermark.": "JPG ya PSD wedding album sheets ko WhatsApp-ready client approval PDFs mein badlein, custom sequence aur studio watermark ke saath.",
    "Ask on WhatsApp for the Album Maxx 2027 demo trial and check Photoshop compatibility on your PC.": "WhatsApp par Album Maxx 2027 demo trial lein aur apne PC ke Photoshop par compatibility test karein.",
    "Can I try a demo before buying?": "Kya kharidne se pehle demo trial mil sakta hai?",
    "Which album sizes are supported?": "Kaun-kaun se album sizes support hote hain?",
    "Does this website take online payments?": "Kya is website par online payment hota hai?",
    "Do I need internet all the time to use Album Maxx?": "Kya Album Maxx chalane ke liye hamesha internet chahiye?",
    "Internet is required only to download the setup, creative packs and complete license activation. Once activated, you can design wedding albums smoothly offline inside Photoshop.": "Internet sirf setup download karne, packs lene aur activation ke liye chahiye. Ek baar activate hone ke baad aap Photoshop mein offline bhi kaam kar sakte hain.",

    // Price, Products, Downloads, Gallery, Contact, About, Portfolio, PDF Converter, AI Studio
    "MERRY CHRISTMAS · FESTIVE LICENSE OFFERS": "MERRY CHRISTMAS · FESTIVE LICENSE OFFERS",
    "Choose your software and the Christmas offer license that fits your studio.": "Apna software aur apne studio ke liye best Christmas offer license chunein.",
    "Choose a plan for your photography studio or recharge coins for lab publishing. Deliver Digital Wedding Album flipbooks to your clients for lifetime.": "Apne photography studio ke liye plan chunein ya lab publishing ke liye coins recharge karein. Clients ko lifetime ke liye Digital Wedding Album flipbooks dein.",
    "More Shootmagic software": "Shootmagic ke aur softwares",
    "AI-assisted photo tools for your editing workflow are currently in final preparation. Launching soon.": "Aapki photo editing ke liye AI tools abhi final preparation mein hain. Bahut jald launch ho raha hai.",
    "Stay tuned for release & pricing": "Release aur pricing ke liye jude rahein",
    "Downloads & freebies": "Downloads aur freebies",
    "A place for Shootmagic resources, PSD templates and useful design assets.": "Shootmagic resources, PSD templates aur useful design assets ke liye ek jagah.",
    "For available resources and download links, contact Shootmagic.": "Available resources aur download links ke liye Shootmagic se contact karein.",
    "Free design resources and sample assets will appear in this section.": "Free design resources aur sample assets is section mein add kiye jayenge.",
    "Album sample templates will be listed with their size, preview and download link.": "Album sample templates unke size, preview aur download link ke saath yahan milenge.",
    "Enquire about the current Album Maxx trial setup and compatibility.": "Album Maxx trial setup aur compatibility ke liye enquiry karein.",
    "Explore software screenshots, launches, workshops and studio events.": "Software screenshots, launches, workshops aur studio events dekhein.",
    "Browse the original screens. Click an image for a full-screen preview.": "Original screens dekhein. Full-screen preview ke liye kisi bhi image par click karein.",
    "Software videos & tutorials": "Software videos aur tutorials",
    "Overview, installation and workflow videos will appear here.": "Overview, installation aur workflow videos yahan dikhai denge.",
    "Events & workshops": "Events aur workshops",
    "Illustrative event visuals. Replace with your actual event photographs.": "Illustrative event visuals — actual event photos ke saath update kiye jayenge.",
    "Software enquiries, product trials and help choosing your album workflow.": "Software enquiries, product trials aur sahi workflow chunne mein madad ke liye contact karein.",
    "Connect with us.": "Humse judein.",
    "Share what you need for your studio. Contact the team on WhatsApp for product enquiries and setup assistance.": "Apne studio ki zaroorat batayein. Product enquiry aur setup help ke liye team se WhatsApp par baat karein.",
    "Open our email enquiry form": "Email enquiry form kholein",
    "Prepare your enquiry.": "Apni enquiry bhejein.",
    "Share your details and continue to WhatsApp to review and send your message.": "Apni details bharein aur message bhejne ke liye WhatsApp par continue karein.",
    "How can we help?": "Hum aapki kya madad kar sakte hain?",
    "Photography, editing and practical software tools for creative workflows.": "Photography, editing aur creative workflows ke liye practical software tools.",
    "Shootmagic brings together photography, editing and album design. Our software work focuses on making everyday editing and album preparation more convenient for photographers and designers.": "Shootmagic photography, editing aur album design ko ek saath laata hai. Hamara focus photographers aur designers ke roz ke kaam ko aur aasaan banana hai.",
    "Shootmagic Album Maxx 2027 connects template selection, photo placement, special pages and output tools in one Windows application that works with Photoshop.": "Shootmagic Album Maxx 2027 template selection, photo placement, special pages aur output tools ko ek hi Windows app mein jodta hai jo Photoshop ke saath kaam karta hai.",
    "The creator behind Shootmagic Photography and the Shootmagic software project, bringing together photography, cinematic storytelling and practical creative tools.": "Shootmagic Photography aur Shootmagic software ke creator — jo photography, cinematic storytelling aur practical creative tools ko saath laate hain.",
    "The goal is to build useful tools around the practical needs of photography, editing and album design.": "Hamara goal photography, editing aur album design ki real zarooraton ke hisaab se useful tools banana hai.",
    "Photographs and films that tell your story.": "Aisi photos aur films jo aapki kahani sunati hain.",
    "Watch here or open the film on YouTube when available.": "Yahan dekhein ya available hone par YouTube par open karein.",
    "Talk to King Akash Dhruw and Team for a demo, setup details and activation assistance.": "Demo, setup details aur activation help ke liye King Akash Dhruw aur Team se baat karein.",
    "AI-assisted photo tools for your editing workflow are currently in final preparation. Contact the team to register interest or ask about upcoming features.": "Aapki editing workflow ke liye AI photo tools abhi final preparation mein hain. Upcoming features ya updates ke liye team se contact karein.",
    "Talk to King Akash Dhruw and Team for early updates and release details.": "Early updates aur release details ke liye King Akash Dhruw aur Team se baat karein.",
    "Understand the workflow, prepare your computer and get started with the official setup.": "Workflow ko samjhein, apna PC ready karein aur official setup ke saath shuru karein.",
    "Album previews in one PDF": "Ek hi PDF mein album previews",
    "Bring album pages together into a convenient PDF for review and sharing.": "Review aur sharing ke liye sabhi album pages ko ek convenient PDF mein jod dein.",
    "This standalone product focuses on the PDF preparation workflow, so you can discuss the available build and supported formats with the team.": "Ye standalone product PDF preparation workflow par focus karta hai — available build aur supported formats ki jaankari team se le sakte hain.",
    "Page order & preparation": "Page order aur taiyari",
    "Prepare your pages in the sequence you want the viewer to see.": "Apne pages ko usi sequence mein set karein jisme aap client ko dikhana chahte hain.",
    "Ask for a demonstration of page ordering, adding/removing pages and preview controls in the current standalone release.": "Current release mein page ordering, pages add/remove aur preview controls ka demo dekhne ke liye poochein.",
    "Quality & watermark options": "Quality aur watermark options",
    "The Shootmagic PDF workflow includes quality and watermark tools.": "Shootmagic PDF workflow mein quality aur watermark tools dono shamil hain.",
    "Confirm which quality presets, text/logo watermark controls and input formats are available in the supplied PDF Converter build.": "PDF Converter build mein kaun-se quality presets, text/logo watermark controls aur input formats milte hain, ye team se confirm kar lein.",
    "Lifetime license offer": "Lifetime license offer",
    "The listed offer is ₹299 against MRP ₹999, with a Lifetime License.": "Listed offer MRP ₹999 ki jagah ₹299 hai, Lifetime License ke saath.",
    "Confirm device allowance, activation terms and update coverage before purchasing.": "Purchase se pehle PC limit, activation terms aur updates ki jaankari confirm kar lein.",
    "Lifetime describes the license duration; it does not specify every future upgrade.": "Lifetime se matlab license ki validity hai; isme har future upgrade automatically shamil hona zaroori nahi hai.",
    "Trial & support": "Trial aur support",
    "Contact Shootmagic for the trial setup and current limits.": "Trial setup aur limits ke liye Shootmagic se contact karein.",
    "Share your input format, approximate file size and desired PDF quality so the team can help you choose the correct workflow.": "Apna input format, file size aur PDF quality requirement share karein taaki team aapko sahi workflow bata sake.",
    "Windows desktop PC; confirm your Windows version with the team for the supplied standalone build.": "Windows desktop PC; apne Windows version ki compatibility team se confirm kar lein.",
    "Prepare your album page files. Confirm JPG/PSD support and whether Photoshop is needed for PSD input in the current release.": "Apni album page files taiyar rakhein. Current release mein JPG/PSD support aur Photoshop requirement team se confirm kar lein.",
    "Available memory and disk space must accommodate your input pages, processing and output PDF. Exact tested minimum specifications will be supplied with the release.": "Aapke PC mein input pages, processing aur output PDF ke hisaab se enough RAM aur storage honi chahiye.",
    "Obtain setup and activation instructions from Shootmagic. Confirm PC allowance and internet requirements before purchase.": "Shootmagic se setup aur activation steps lein. Purchase se pehle PC limit aur internet requirement confirm karein.",
    "Request the official Shootmagic PDF Converter setup and confirm compatibility with your Windows version.": "Official Shootmagic PDF Converter setup maangein aur apne Windows version ke saath compatibility check karein.",
    "Install the supplied setup and complete the trial or license activation steps.": "Diye gaye setup ko install karein aur trial ya license activation complete karein.",
    "Import a small set of supported page files and choose your output folder.": "Kuch sample page files import karein aur apna output folder select karein.",
    "Arrange the pages and select the available quality and watermark settings.": "Pages arrange karein aur available quality aur watermark settings chunein.",
    "Create a test PDF and check page order, image quality and watermark placement before processing the complete album.": "Poora album process karne se pehle ek test PDF banakar page order, quality aur watermark check kar lein.",
    "AI-assisted photo workflow": "AI-assisted photo workflow",
    "A dedicated Shootmagic product for exploring AI-assisted image processing.": "AI-assisted image processing ke liye ek dedicated Shootmagic product.",
    "Use the current release demo to assess the results on your own photographs before purchase.": "Purchase se pehle apni photos par result dekhne ke liye current release ka demo zaroor lein.",
    "Portrait restoration": "Portrait restoration",
    "The project includes a portrait restoration workflow with guided setup for the required tools.": "Isme zaroori tools ke guided setup ke saath portrait restoration workflow shamil hai.",
    "Confirm the tools and models included in your supplied release; available results depend on the input image and installed model.": "Apne release mein kaun-se tools aur models milte hain ye confirm kar lein; result input photo aur installed model par depend karta hai.",
    "Model setup & processing": "Model setup aur processing",
    "Some tools need an AI engine and model files in addition to the desktop application.": "Kuch tools ke liye desktop app ke saath AI engine aur model files bhi chahiye hoti hain.",
    "Obtain the official installation guide and model links from the team.": "Team se official installation guide aur model links lein.",
    "Processing performance varies with the selected model and computer.": "Processing speed selected model aur aapke PC hardware par depend karti hai.",
    "Review every result": "Har result ko check karein",
    "Compare the processed image with your original, paying attention to facial identity, texture and fine detail.": "Processed image ko original se compare karein — face details, texture aur clarity zaroor check karein.",
    "Keep originals backed up and use a separate output folder for edited files.": "Original photos ka backup rakhein aur edited files ke liye alag output folder use karein.",
    "The listed offer is ₹499 against MRP ₹1,499, with a Lifetime License.": "Listed offer MRP ₹1,499 ki jagah ₹499 hai, Lifetime License ke saath.",
    "Confirm the device allowance, model downloads and update terms with the team before buying.": "Purchase se pehle PC limit, model downloads aur update terms team se confirm karein.",
    "Choose the right setup": "Sahi setup chunein",
    "Share your Windows version, processor, RAM and graphics hardware when enquiring.": "Enquiry karte waqt apna Windows version, processor, RAM aur graphics card details share karein.",
    "Ask for a demonstration of the current toolset; features and model requirements vary by release.": "Current toolset ka demo dekhne ke liye poochein; features release ke hisaab se badal sakte hain.",
    "Windows desktop PC. Confirm the supported Windows versions for the build provided by Shootmagic.": "Windows desktop PC. Supported Windows versions ki jaankari Shootmagic team se confirm karein.",
    "Install the model dependencies required by your selected tool using the official instructions. The team will guide you through the required setup.": "Official instructions ke hisaab se zaroori model dependencies install karein — team aapko poora setup guide karegi.",
    "CPU/GPU compatibility and memory requirements depend on the model. Send your hardware details to the team; exact tested minimum specifications are not yet listed here.": "CPU/GPU aur RAM requirement model par depend karti hai. Apne PC ke specs team ko bhejein.",
    "Allow space for the app, AI engine, model downloads and output images. Internet access is required to download the necessary setup and models.": "App, AI engine, models aur output images ke liye enough disk space rakhein. Setup aur models download karne ke liye internet zaroori hai.",
    "Keep a copy of your original photographs and confirm supported input/output formats in the current release.": "Original photos ki copy safe rakhein aur supported input/output formats confirm kar lein.",
    "Request the official AI Studio setup, model links and the installation guide for the current version.": "Current version ke liye official AI Studio setup, model links aur installation guide maangein.",
    "Confirm hardware compatibility before downloading the required engine and models.": "AI engine aur models download karne se pehle apne PC ki hardware compatibility confirm karein.",
    "Install the desktop application and complete the supplied activation process.": "Desktop app install karein aur activation process complete karein.",
    "Follow the official AI engine / model installation steps. Use the setup instructions supplied by Shootmagic.": "Shootmagic ke diye gaye official steps follow karke AI engine aur model install karein.",
    "Open the app and test one image with the selected tool. If an engine or model is missing, complete its setup before processing.": "App open karke pehle ek photo par test karein. Agar koi model missing ho to pehle uska setup complete karein.",
    "Review the result against the original and save your output separately.": "Result ko original photo se compare karein aur output ko alag folder mein save karein.",

    // New Home Fullscreen Showcase & Contact FAQ Submenu
    "Create Stunning Wedding Albums in Seconds": "Kuch hi Seconds mein Shandaar Wedding Albums Banayein",
    "Turn Wedding Albums into Immersive 3D Flipbooks": "Wedding Albums ko Immersive 3D Flipbooks mein Badlein",
    "Scroll down for full page details": "Neeche scroll karke poori details dekhein",
    "Open Full Album Maxx Page": "Poora Album Maxx Page Kholein"
  };

  const languageByCode = new Map(languages.map(language => [language.code, language]));
  const translateUrl = "https://translate.googleapis.com/translate_a/single";
  const cacheKey = "shootmagic-translation-cache-v3";
  const appliedText = new WeakMap();
  const appliedAttributes = new WeakMap();
  const menu = document.createElement("div");
  const status = document.createElement("p");
  const switcher = document.createElement("div");
  const headerTools = document.createElement("div");
  const button = document.createElement("button");
  const currentLabel = document.createElement("span");
  let activeLanguage = "en";
  let pendingEntries = [];
  let pendingTimer;

  function getSavedLanguage() {
    try {
      const saved = localStorage.getItem("shootmagic-language");
      if (languageByCode.has(saved)) return saved;
    } catch (error) {
      console.warn("Could not read the saved language preference.", error);
    }
    return "en";
  }

  function announce(message) {
    status.textContent = message;
    status.hidden = !message;
    button.classList.toggle("has-error", Boolean(message && /unavailable|could not|failed/i.test(message)));
  }

  function updateActiveLanguage(code) {
    activeLanguage = code;
    const language = languageByCode.get(code) || languages[0];
    currentLabel.textContent = language.name;
    button.setAttribute("aria-label", "Choose language. Current language: " + language.name);
    menu.querySelectorAll("[data-language]").forEach(option => {
      const selected = option.dataset.language === code;
      option.setAttribute("aria-checked", String(selected));
      option.classList.toggle("is-selected", selected);
    });
    document.documentElement.lang = code === "hinglish" ? "hi-Latn" : code;
    document.documentElement.dir = code === "ur" ? "rtl" : "ltr";
  }

  function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      console.warn("Could not read the saved translation data.", error);
      return null;
    }
  }

  function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (error) {
      console.warn("Could not save translation data in browser storage.", error);
    }
  }

  function loadCache() {
    try {
      return JSON.parse(storageGet(cacheKey) || "{}");
    } catch (error) {
      console.warn("The saved translation cache is invalid and will be rebuilt.", error);
      return {};
    }
  }

  function shouldSkip(element) {
    return !element || Boolean(element.closest(
      ".language-switcher,.notranslate,[translate='no'],.brand-name,.logo,script,style,noscript,svg,pre,code,input,textarea"
    ));
  }

  function createTextEntry(node) {
    if (!node.isConnected || shouldSkip(node.parentElement)) return null;
    const original = node.nodeValue;
    const match = /^(\s*)([\s\S]*?)(\s*)$/.exec(original);
    if (!match || !match[2].trim()) return null;
    return {
      kind: "text",
      node,
      original,
      source: match[2],
      prefix: match[1],
      suffix: match[3]
    };
  }

  function createAttributeEntry(node, attribute) {
    if (!node.isConnected || shouldSkip(node)) return null;
    const original = node.getAttribute(attribute);
    if (!original || !original.trim()) return null;
    return { kind: "attribute", node, attribute, original, source: original };
  }

  function collectInitialEntries() {
    const entries = [];
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      const entry = createTextEntry(node);
      if (entry) entries.push(entry);
    }

    document.querySelectorAll("[alt],[title],[placeholder],[aria-label]").forEach(element => {
      ["alt", "title", "placeholder", "aria-label"].forEach(attribute => {
        if (!element.hasAttribute(attribute)) return;
        const entry = createAttributeEntry(element, attribute);
        if (entry) entries.push(entry);
      });
    });

    const description = document.querySelector('meta[name="description"]');
    const descriptionEntry = description && createAttributeEntry(description, "content");
    if (descriptionEntry) entries.push(descriptionEntry);
    return entries;
  }

  function translateHinglishText(source) {
    const normalized = source.replace(/\s+/g, " ").trim();
    if (Object.prototype.hasOwnProperty.call(hinglishMap, normalized)) {
      return hinglishMap[normalized];
    }
    return source;
  }

  function makeBatches(entries) {
    const batches = [];
    let batch = [];
    let length = 0;
    entries.forEach(entry => {
      const cost = entry.source.length + 36;
      if (batch.length && length + cost > 1600) {
        batches.push(batch);
        batch = [];
        length = 0;
      }
      batch.push(entry);
      length += cost;
    });
    if (batch.length) batches.push(batch);
    return batches;
  }

  function parseTranslationResponse(data, markers) {
    if (!Array.isArray(data) || !Array.isArray(data[0])) {
      throw new Error("The translation service returned an unexpected response.");
    }
    const combined = data[0].map(part => part && typeof part[0] === "string" ? part[0] : "").join("");
    const translated = [];
    let cursor = 0;
    markers.forEach((marker, index) => {
      const start = combined.indexOf(marker, cursor);
      if (start < 0) throw new Error("The translated text could not be matched to the page.");
      const contentStart = start + marker.length;
      const next = index + 1 < markers.length ? combined.indexOf(markers[index + 1], contentStart) : combined.length;
      if (next < 0) throw new Error("The translated text could not be matched to the page.");
      translated.push(combined.slice(contentStart, next).replace(/^\s*\n/, "").replace(/\n+$/, ""));
      cursor = next;
    });
    return translated;
  }

  async function translateBatch(entries, target) {
    const batchId = Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    const markers = entries.map((entry, index) => "SMX" + batchId + "N" + index + "QXZ");
    const text = entries.map((entry, index) => markers[index] + "\n" + entry.source).join("\n\n");
    const params = new URLSearchParams({ client: "gtx", sl: "en", tl: target, dt: "t", q: text });
    let lastError;

    for (let attempt = 0; attempt < 3; attempt++) {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 12000);
      try {
        const response = await fetch(translateUrl + "?" + params.toString(), { signal: controller.signal });
        if (!response.ok) throw new Error("Translation request failed with status " + response.status + ".");
        const translated = parseTranslationResponse(await response.json(), markers);
        return translated;
      } catch (error) {
        lastError = error;
        if (attempt < 2) await new Promise(resolve => window.setTimeout(resolve, 350 * (attempt + 1)));
      } finally {
        window.clearTimeout(timeout);
      }
    }
    throw lastError || new Error("Translation could not be completed.");
  }

  async function fetchTranslations(entries, language) {
    if (language === "hinglish") {
      const map = {};
      entries.forEach(entry => {
        map[entry.source] = translateHinglishText(entry.source);
      });
      return map;
    }
    const target = language;
    const cache = loadCache();
    const cachedBySource = cache[target] && typeof cache[target] === "object" ? cache[target] : {};
    const uniqueSources = Array.from(new Set(entries.map(entry => entry.source)));
    const missing = uniqueSources.filter(source => typeof cachedBySource[source] !== "string");
    const batches = makeBatches(missing.map(source => ({ source })));
    let batchIndex = 0;

    async function worker() {
      while (batchIndex < batches.length) {
        const current = batchIndex++;
        const batch = batches[current];
        const translations = await translateBatch(batch, target);
        batch.forEach((entry, index) => {
          cachedBySource[entry.source] = translations[index];
        });
      }
    }

    await Promise.all(Array.from({ length: Math.min(3, batches.length) }, worker));
    cache[target] = cachedBySource;
    storageSet(cacheKey, JSON.stringify(cache));
    return cachedBySource;
  }

  function applyEntries(entries, translations) {
    entries.forEach(entry => {
      const value = translations[entry.source];
      if (typeof value !== "string" || value === entry.source) return;
      if (entry.kind === "text") {
        if (!entry.node.isConnected || entry.node.nodeValue !== entry.original) return;
        const translated = entry.prefix + value + entry.suffix;
        entry.node.nodeValue = translated;
        appliedText.set(entry.node, translated);
      } else if (entry.kind === "attribute") {
        if (!entry.node.isConnected || entry.node.getAttribute(entry.attribute) !== entry.original) return;
        entry.node.setAttribute(entry.attribute, value);
        let attributes = appliedAttributes.get(entry.node);
        if (!attributes) {
          attributes = new Map();
          appliedAttributes.set(entry.node, attributes);
        }
        attributes.set(entry.attribute, value);
      }
    });
  }

  async function translateEntries(entries, language) {
    if (!entries.length) return;
    const translations = await fetchTranslations(entries, language);
    applyEntries(entries, translations);
  }

  function queueDynamicEntry(entry) {
    if (!entry) return;
    pendingEntries.push(entry);
    window.clearTimeout(pendingTimer);
    pendingTimer = window.setTimeout(async () => {
      const entries = pendingEntries;
      pendingEntries = [];
      try {
        await translateEntries(entries, activeLanguage);
      } catch (error) {
        console.error("Could not translate updated page content.", error);
        announce("Some updated text could not be translated. Please reload or choose English.");
      }
    }, 250);
  }

  function observeDynamicContent() {
    const observer = new MutationObserver(records => {
      records.forEach(record => {
        if (record.type === "characterData") {
          if (record.target.nodeValue === appliedText.get(record.target)) return;
          queueDynamicEntry(createTextEntry(record.target));
        } else if (record.type === "childList") {
          record.addedNodes.forEach(added => {
            if (added.nodeType === Node.TEXT_NODE) {
              queueDynamicEntry(createTextEntry(added));
            } else if (added.nodeType === Node.ELEMENT_NODE && !shouldSkip(added)) {
              const walker = document.createTreeWalker(added, NodeFilter.SHOW_TEXT);
              let textNode;
              while ((textNode = walker.nextNode())) queueDynamicEntry(createTextEntry(textNode));
            }
          });
        } else if (record.type === "attributes" && record.attributeName) {
          const previous = appliedAttributes.get(record.target);
          if (previous && record.target.getAttribute(record.attributeName) === previous.get(record.attributeName)) return;
          queueDynamicEntry(createAttributeEntry(record.target, record.attributeName));
        }
      });
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["alt", "aria-label", "placeholder", "title"]
    });
  }

  async function translatePage() {
    if (activeLanguage !== "hinglish") {
      announce("Translating page…");
    }
    button.setAttribute("aria-busy", "true");
    try {
      const entries = collectInitialEntries();
      await translateEntries(entries, activeLanguage);
      button.setAttribute("aria-busy", "false");
      announce("");
      observeDynamicContent();
    } catch (error) {
      button.setAttribute("aria-busy", "false");
      console.error("Could not translate the page.", error);
      announce("Translation is unavailable right now. The page remains in English.");
    }
  }

  function saveLanguage(code) {
    try {
      localStorage.setItem("shootmagic-language", code);
    } catch (error) {
      console.warn("Could not save the language preference.", error);
    }
  }

  function positionMenu() {
    const switcherLeft = switcher.getBoundingClientRect().left;
    const menuWidth = menu.getBoundingClientRect().width;
    const availableRight = document.documentElement.clientWidth - switcherLeft;
    if (availableRight >= menuWidth) {
      menu.style.left = "0";
      menu.style.right = "auto";
    } else {
      menu.style.left = "auto";
      menu.style.right = "0";
    }
  }

  function changeLanguage(code) {
    if (!languageByCode.has(code)) return;
    menu.hidden = true;
    button.setAttribute("aria-expanded", "false");
    if (code === activeLanguage && status.hidden) return;
    saveLanguage(code);
    window.location.reload();
  }

  function createSwitcher() {
    const themeToggle = document.querySelector(".theme-toggle");
    if (!themeToggle) return;

    switcher.className = "language-switcher notranslate";
    switcher.setAttribute("translate", "no");
    headerTools.className = "header-tools";
    button.type = "button";
    button.className = "language-toggle";
    button.setAttribute("aria-haspopup", "menu");
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", "shootmagic-language-menu");
    button.innerHTML = '<i class="bi bi-globe2" aria-hidden="true"></i>';
    currentLabel.className = "language-current";
    button.appendChild(currentLabel);

    menu.className = "language-menu";
    menu.id = "shootmagic-language-menu";
    menu.setAttribute("role", "menu");
    menu.setAttribute("aria-label", "Choose a language");
    menu.hidden = true;

    const heading = document.createElement("span");
    heading.className = "language-menu-heading";
    heading.textContent = "Language";
    menu.appendChild(heading);

    languages.forEach(language => {
      const option = document.createElement("button");
      option.type = "button";
      option.className = "language-option";
      option.dataset.language = language.code;
      option.textContent = language.label;
      option.setAttribute("role", "menuitemradio");
      option.setAttribute("aria-checked", "false");
      option.addEventListener("click", () => changeLanguage(language.code));
      menu.appendChild(option);
    });

    const credit = document.createElement("a");
    credit.className = "language-credit";
    credit.href = "https://translate.google.com/";
    credit.target = "_blank";
    credit.rel = "noopener noreferrer";
    credit.setAttribute("role", "menuitem");
    credit.textContent = "Powered by Google Translate";
    menu.appendChild(credit);

    status.className = "language-status";
    status.id = "shootmagic-language-status";
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    status.hidden = true;
    menu.appendChild(status);
    button.setAttribute("aria-describedby", status.id);

    button.addEventListener("click", () => {
      menu.hidden = !menu.hidden;
      button.setAttribute("aria-expanded", String(!menu.hidden));
      if (!menu.hidden) {
        positionMenu();
        menu.querySelector(".is-selected")?.focus();
      }
    });

    menu.addEventListener("keydown", event => {
      const options = Array.from(menu.querySelectorAll(".language-option"));
      const currentIndex = options.indexOf(document.activeElement);
      let nextIndex = currentIndex;
      if (event.key === "Escape") {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
        button.focus();
        return;
      }
      if (event.key === "ArrowDown") nextIndex = (currentIndex + 1) % options.length;
      else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + options.length) % options.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = options.length - 1;
      else return;
      event.preventDefault();
      options[nextIndex].focus();
    });

    document.addEventListener("click", event => {
      if (!switcher.contains(event.target) && !menu.hidden) {
        menu.hidden = true;
        button.setAttribute("aria-expanded", "false");
      }
    });
    window.addEventListener("resize", () => {
      if (!menu.hidden) positionMenu();
    });

    switcher.append(button, menu);
    const header = themeToggle.parentNode;
    header.insertBefore(headerTools, themeToggle);
    headerTools.append(themeToggle, switcher);
    updateActiveLanguage(activeLanguage);
  }

  activeLanguage = getSavedLanguage();
  createSwitcher();
  if (activeLanguage !== "en") {
    updateActiveLanguage(activeLanguage);
    translatePage();
  }
})();
