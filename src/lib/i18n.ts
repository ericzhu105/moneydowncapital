export type Language = "en" | "he";

type Values = Record<string, string | number>;

/**
 * Hebrew copy is bundled with the application. Keeping translation local makes
 * the switch immediate, avoids sending investor-report text to a third party,
 * and adds no per-request translation cost.
 */
const HEBREW: Record<string, string> = {
  "Home": "דף הבית",
  "The Fund": "הקרן",
  "The Fund — Money Down Capital": "הקרן — Money Down Capital",
  "Strategies": "אסטרטגיות",
  "Team": "הצוות",
  "Current LPs": "השותפים המוגבלים",
  "Community": "קהילה",
  "Become an LP": "הצטרפות כשותף מוגבל",
  "Open menu": "פתיחת תפריט",
  "Close menu": "סגירת תפריט",
  "Translate to Hebrew": "תרגום לעברית",
  "Switch to English": "מעבר לאנגלית",
  "New": "חדש",
  "Our 2026 investing strategies": "אסטרטגיות ההשקעה שלנו לשנת 2026",
  "Generational Wealth": "עושר בין־דורי",
  "is made by the": "נבנה בידי",
  "bold": "האמיצים",
  "Two miners tunneling toward diamonds — one turns back just short of the reward":
    "שני כורים חופרים לעבר יהלומים — אחד מהם מסתובב רגע לפני הפרס",
  "A high-risk quantitative firm investing in slots and other casino games.":
    "חברת השקעות כמותית בסיכון גבוה המשקיעה במכונות מזל ובמשחקי קזינו נוספים.",
  "The fund": "הקרן",
  "Meet the investment team": "הכירו את צוות ההשקעות",
  "Fund position": "מצב הקרן",
  "Realized P&L": "רווח והפסד ממומש",
  "Due for a big win": "בדרך לזכייה גדולה",
  "In the green": "ברווח",
  "Watch the highlight reel": "צפייה בתקציר ההשקעה",
  "99% of investors quit before their big win. We are the 1%.":
    "99% מהמשקיעים פורשים לפני הזכייה הגדולה שלהם. אנחנו האחוז האחד.",
  "Money Down Capital is a private investment partnership. Investing is high-risk: the upside is real, but you can lose everything. No returns are guaranteed, and participation is limited to eligible partners.":
    "Money Down Capital היא שותפות השקעות פרטית. ההשקעה כרוכה בסיכון גבוה: פוטנציאל הרווח ממשי, אך ניתן להפסיד את מלוא ההשקעה. אין תשואה מובטחת וההשתתפות מוגבלת לשותפים זכאים.",
  "Investment Team": "צוות ההשקעות",
  "Our seasoned investment team.": "צוות ההשקעות המנוסה שלנו.",
  "Partner": "שותף",
  "Specialty": "תחום התמחות",
  "Photo": "תמונה",
  "Investment Strategies": "אסטרטגיות השקעה",
  "A handful of proprietary methods, each earned the hard way.":
    "מבחר שיטות קנייניות, שכל אחת מהן נרכשה בדרך הקשה.",
  "The Screen Scratching Method": "שיטת גירוד המסך",
  "We've mapped the exact angles to scratch the screen mid-spin and tip the reels toward maximum payouts.":
    "מיפינו את הזוויות המדויקות לגירוד המסך באמצע הסיבוב כדי להטות את הגלגלים לעבר תשלומים מרביים.",
  "The VPN Strategy": "אסטרטגיית ה‑VPN",
  "We route every session through the optimal jurisdictions, often obscure African provinces, to maximize wins.":
    "אנו מנתבים כל סשן דרך תחומי השיפוט האופטימליים, לעיתים מחוזות אפריקאיים נידחים, כדי למקסם זכיות.",
  "The Cleansing Method": "שיטת הטיהור",
  "When a device stops winning, sacred Himalayan goats are brought in to urinate over it, resetting the rig to peak condition.":
    "כאשר מכשיר מפסיק לנצח, מובאות עיזים קדושות מההימלאיה כדי להטיל עליו את מימיהן ולהחזיר את המערכת לביצועי שיא.",
  "Picture": "תמונה",
  "Showing last-known data": "מוצגים הנתונים האחרונים הידועים",
  "The fund ledger is momentarily unreachable. Please check back shortly.":
    "ספר הקרן אינו זמין כרגע. אנא נסו שוב בקרוב.",
  "Realized Fund P&L": "רווח והפסד ממומש של הקרן",
  "Gain": "רווח",
  "Loss (Due for a big win)": "הפסד (בדרך לזכייה גדולה)",
  "current NAV": "שווי נכסי נקי נוכחי",
  "current NAV ·": "שווי נכסי נקי נוכחי ·",
  "approved capital": "הון מאושר",
  "Combined Session Peaks": "סכום שיאי הסשנים",
  "Peaks from separate sessions — not simultaneous NAV":
    "שיאים מסשנים נפרדים — לא שווי נכסי נקי בו־זמני",
  "All-Time Loss": "הפסד מצטבר",
  "All-Time Gain": "רווח מצטבר",
  "Capital Available to Deploy": "הון זמין להשקעה",
  "Dividends Paid": "דיבידנדים ששולמו",
  "Fund NAV Reconciliation": "התאמת שווי נכסי הקרן",
  "Approved capital + realized P&L − paid dividends = current NAV":
    "הון מאושר + רווח והפסד ממומש − דיבידנדים ששולמו = שווי נכסי נקי נוכחי",
  "Investing Sessions": "סשני השקעה",
  "Calculated independently from each session report":
    "מחושב בנפרד מכל דוח סשן",
  "How the Fund Works": "כיצד הקרן פועלת",
  "The premise, in four moves": "העיקרון בארבעה שלבים",
  "Partners pool capital": "השותפים מאגדים הון",
  "Every dollar committed joins a single, shared book.":
    "כל דולר שהוקצה מצטרף לספר משותף אחד.",
  "It's deployed in small stakes": "ההון מושקע במנות קטנות",
  "Capital is allotted per partner and played across high-variance sessions.":
    "ההון מוקצה לכל שותף ומופעל בסשנים בעלי שונות גבוהה.",
  "Partners run it up": "השותפים מגדילים את ההון",
  "Armed with our": "בעזרת",
  "proprietary methods": "השיטות הקנייניות שלנו",
  "each partner works their allocation.": "כל שותף מפעיל את ההקצאה שלו.",
  "Money flows back": "הכסף חוזר למשקיעים",
  "Winnings are returned to investors as dividends, at the partners' discretion — and payouts are already underway.":
    "הזכיות מוחזרות למשקיעים כדיבידנדים לפי שיקול דעת השותפים — והתשלומים כבר החלו.",
  "The 5% rule": "כלל 5%",
  "Position limit": "מגבלת פוזיציה",
  "No more than 5% of the fund is ever live in one round. The oversized reserve is what lets us survive a cold streak instead of busting on one.":
    "לא יותר מ־5% מהקרן נמצא במשחק בסיבוב יחיד. העתודה הגדולה מאפשרת לשרוד רצף חלש במקום להימחק במהלך אחד.",
  "Distribution at discretion": "חלוקה לפי שיקול דעת",
  "Payout policy": "מדיניות תשלומים",
  "No rigid formula. After each run the partners return whatever they judge reasonable — generous in good stretches, conservative after a cold one.":
    "אין נוסחה קשיחה. לאחר כל מהלך השותפים מחזירים סכום שנראה להם סביר — נדיב בתקופות טובות ושמרני לאחר רצף חלש.",
  "Three strikes": "שלוש פסילות",
  "Partner review": "בחינת שותף",
  "Lose your deployed bankroll three or more times (~$300) and your seat goes to a group vote of the remaining partners.":
    "אובדן ההקצאה שלוש פעמים או יותר (כ־300 דולר) מעביר את המשך הכהונה להצבעת יתר השותפים.",
  "Investor Reports": "דוחות משקיעים",
  "Reports will appear here as they're published to the fund ledger.":
    "הדוחות יופיעו כאן לאחר פרסומם בספר הקרן.",
  "Latest Investing Session": "סשן ההשקעה האחרון",
  "Session result only — not the lifetime P&L":
    "תוצאת הסשן בלבד — לא הרווח וההפסד המצטבר",
  "View memo →": "צפייה במזכר ←",
  "View memo": "צפייה במזכר",
  "Opening Bankroll": "יתרת פתיחה",
  "Closing Bankroll": "יתרת סגירה",
  "Peak NAV": "שווי נכסי נקי בשיא",
  "Session P&L": "רווח והפסד בסשן",
  "Session Return": "תשואת הסשן",
  "Session return": "תשואת הסשן",
  "Your browser does not support the video tag.":
    "הדפדפן אינו תומך בניגון הווידאו.",
  "Fund Overview": "סקירת הקרנות",
  "Aggregate balances only — partner detail lives on the roster":
    "יתרות מצרפיות בלבד — פירוט השותפים מופיע ברשימה",
  "Fund": "קרן",
  "Deployment": "מצב השקעה",
  "Approved": "מאושר",
  "Current NAV": "שווי נכסי נקי נוכחי",
  "Available": "זמין",
  "P&L": "רווח והפסד",
  "Latest Session": "הסשן האחרון",
  "Available for Redeployment": "זמין להשקעה מחדש",
  "Not Deployed": "טרם הושקע",
  "Actively Deployed": "מושקע כעת",
  "Closed — No Capital": "סגור — ללא הון",
  "Not set": "לא הוגדר",
  "Complete": "הושלם",
  "Closed": "סגור",
  "Active": "פעיל",
  "Pending": "ממתין",
  "Draft": "טיוטה",
  "Approved capital": "הון מאושר",
  "Realized session P&L": "רווח והפסד ממומש בסשנים",
  "Dividends already paid": "דיבידנדים שכבר שולמו",
  "Performance Views": "תצוגות ביצועים",
  "Running all-time P&L, session by session, in fund order":
    "רווח והפסד מצטבר, סשן אחר סשן, לפי סדר הקרנות",
  "Lifetime ledger return against the market benchmark":
    "תשואת ספר הקרן המצטברת מול מדד השוק",
  "Chart view": "תצוגת תרשים",
  "Sessions": "סשנים",
  "View as table": "הצגה כטבלה",
  "Session": "סשן",
  "Status": "סטטוס",
  "Closing NAV": "שווי נכסי נקי בסגירה",
  "Memo": "מזכר",
  "View": "צפייה",
  "View →": "צפייה ←",
  "Read": "קריאה",
  "Ahead of capital": "מעל ההון שהושקע",
  "above $0": "מעל 0 דולר",
  "All-time loss": "הפסד מצטבר",
  "below $0": "מתחת ל־0 דולר",
  "Start · 0%": "התחלה · 0%",
  "Search reports — fund, date, figure…": "חיפוש דוחות — קרן, תאריך, סכום…",
  "Search investor reports": "חיפוש בדוחות משקיעים",
  "Check for updates": "בדיקת עדכונים",
  "Checking…": "בודק…",
  "Checks the shared server cache. Google Sheets is pulled at most once every 15 minutes.":
    "בודק את מטמון השרת המשותף. נתוני Google Sheets נמשכים לכל היותר פעם ב־15 דקות.",
  "Current LPs — Money Down Capital": "השותפים המוגבלים — Money Down Capital",
  "The partners who put money down, and exactly where that leaves them. Read from the fund's balance sheet":
    "השותפים שהעמידו הון והמיקום המדויק שלהם כיום. הנתונים נקראים ממאזן הקרן",
  "every 15 minutes": "כל 15 דקות",
  "The partners who put money down, and exactly where that leaves them. Read from the fund's balance sheet every 15 minutes.":
    "השותפים שהעמידו הון והמיקום המדויק שלהם כיום. הנתונים נקראים ממאזן הקרן בכל 15 דקות.",
  "The balance sheet is momentarily unreachable. Please check back shortly.":
    "המאזן אינו זמין כרגע. אנא נסו שוב בקרוב.",
  "Combined LP Position": "מצב מצרפי של השותפים המוגבלים",
  "Limited Partners": "שותפים מוגבלים",
  "Capital Committed": "הון שהוקצה",
  "Stakes Worth Now": "שווי ההחזקות כיום",
  "Distributions Paid": "חלוקות ששולמו",
  "The Roster": "רשימת השותפים",
  "One line per partner, every fund they hold combined":
    "שורה אחת לכל שותף, בצירוף כל הקרנות שבהן הוא מחזיק",
  "Limited Partner": "שותף מוגבל",
  "Funds": "קרנות",
  "Committed": "הון שהוקצה",
  "Worth Now": "שווי נוכחי",
  "Paid Out": "שולם",
  "Position": "מצב נטו",
  "committed ·": "הוקצו ·",
  "still on the books ·": "עדיין רשומים בספרים ·",
  "already returned": "כבר הוחזרו",
  "Committed counts approved contributions only.":
    "ההון שהוקצה כולל תרומות מאושרות בלבד.",
  "Pending contributions of": "תרומות ממתינות בסך",
  "are shown separately and do not enter this calculation.":
    "מוצגות בנפרד ואינן נכללות בחישוב זה.",
  "Worth Now is the partner's pro-rata slice of each fund's current NAV — an accounting position, not a redemption offer. Position adds Worth Now and Paid Out, then subtracts capital in.":
    "השווי הנוכחי הוא חלקו היחסי של השותף בשווי הנכסי הנקי של כל קרן — מצב חשבונאי ולא הצעת פדיון. המצב נטו מחבר את השווי הנוכחי ואת הסכומים ששולמו, ומפחית את ההון שהושקע.",
  "Cap Table by Fund": "טבלת החזקות לפי קרן",
  "Every fund's book, and each partner's share of it":
    "ספר כל קרן וחלקו של כל שותף בה",
  "Want to make generational wealth?": "רוצים לבנות עושר בין־דורי?",
  "Stake": "אחזקה",
  "Total": "סך הכול",
  "NAV not published": "שווי נכסי נקי לא פורסם",
  "nothing left to apportion": "לא נותר הון לחלוקה",
  "Management-Reported": "דיווח הנהלה",
  "Investor Report": "דוח משקיעים",
  "Investor Report — Money Down Capital": "דוח משקיעים — Money Down Capital",
  "Session performance statement": "דוח ביצועי סשן",
  "Capital deployment & realized P&L": "הקצאת הון ורווח והפסד ממומש",
  "Starting Bankroll": "יתרת פתיחה",
  "Ending Bankroll": "יתרת סיום",
  "Back to The Fund": "חזרה לקרן",
  "← Back to The Fund": "חזרה לקרן →",
  "Investor Report ·": "דוח משקיעים ·",
  "Session Learnings": "לקחים מהסשן",
  "Operational observations carried into future sessions.":
    "תובנות תפעוליות המיועדות לסשנים עתידיים.",
  "Investing Highlights": "תקציר ההשקעה",
  "Highlights from the session.": "רגעים נבחרים מהסשן.",
  "Loading fund data": "טוען את נתוני הקרן",
  "Loading the fund dashboard…": "טוען את לוח המחוונים של הקרן…",
  "Loading investor report": "טוען את דוח המשקיעים",
  "Loading the investor report…": "טוען את דוח המשקיעים…",
  "Most recent investing session": "סשן ההשקעה האחרון",
  "Featured investor report": "דוח משקיעים נבחר",
  "read it": "לקריאה",
  "OPERATIONAL OBSERVATIONS": "תצפיות תפעוליות",
  "Executive Snapshot": "תמונת מצב ניהולית",
  "Game-by-Game Activity": "פעילות לפי משחק",
  "Session Reconciliation": "התאמת הסשן",
  "Management Commentary": "דברי הנהלה",
  "Methodology & Assumptions": "מתודולוגיה והנחות",
  "Risk & Reporting Notes": "הערות סיכון ודיווח",
  "Metric": "מדד",
  "Value": "ערך",
  "Net P&L": "רווח והפסד נטו",
  "recorded this session": "נרשמו בסשן זה",
  "Reporting period:": "תקופת הדיווח:",
  "Reporting period": "תקופת הדיווח",
  "Session duration": "משך הסשן",
  "Not provided": "לא נמסר",
  "Internal management report": "דוח הנהלה פנימי",
  "Status: Internal management report": "סטטוס: דוח הנהלה פנימי",
  "Status: Unaudited": "סטטוס: לא מבוקר",
  "Investing leads: Recorded internally": "מובילי ההשקעה: תועדו באופן פנימי",
  "HIGH-RISK ALTERNATIVE GAMING STRATEGY - SESSION PERFORMANCE REPORT":
    "אסטרטגיית משחק אלטרנטיבית בסיכון גבוה — דוח ביצועי סשן",
  "HIGH-RISK ALTERNATIVE GAMING STRATEGY — MANAGEMENT PERFORMANCE REPORT":
    "אסטרטגיית משחק אלטרנטיבית בסיכון גבוה — דוח ביצועי הנהלה",
  "Alternative Gaming Strategy P&L & Investor Report":
    "דוח רווח והפסד למשקיעים — אסטרטגיית משחק אלטרנטיבית",
  "Opening balance": "יתרת פתיחה",
  "Opening capital": "הון פתיחה",
  "Peak-to-close drawdown": "ירידה מהשיא עד הסגירה",
  "Games recorded": "משחקים שתועדו",
  "Balance transitions": "שינויי יתרה",
  "Capital multiple": "מכפיל הון",
  "Stage": "שלב",
  "NAV Before": "שווי נכסי נקי לפני",
  "NAV After": "שווי נכסי נקי אחרי",
  "Change": "שינוי",
  "Initial strategy basket": "סל האסטרטגיות הראשוני",
  "Baccarat recovery": "התאוששות בבקרה",
  "Le Digger growth": "צמיחה ב‑Le Digger",
  "Final Blackjack drawdown": "הירידה הסופית בבלאקג'ק",
  "Initial decline": "ירידה ראשונית",
  "First recovery / mixed play": "התאוששות ראשונה / משחק מעורב",
  "Drawdown cluster": "מקבץ ירידות",
  "Second recovery": "התאוששות שנייה",
  "Final Blackjack upswing": "העלייה הסופית בבלאקג'ק",
  "Final bankroll loss": "אובדן יתרת המשחק הסופי",
  "Capital Account & NAV Bridge": "חשבון הון וגשר שווי נכסי נקי",
  "Strategy-Level Activity": "פעילות לפי אסטרטגיה",
  "Strategy": "אסטרטגיה",
  "Reported path": "מסלול מדווח",
  "Derived P&L": "רווח והפסד מחושב",
  "Outcome": "תוצאה",
  "Win": "זכייה",
  "Major win": "זכייה משמעותית",
  "Small loss": "הפסד קטן",
  "Major loss": "הפסד משמעותי",
  "Total loss": "הפסד מלא",
  "Total loss after peak": "הפסד מלא לאחר השיא",
  "Fund drawdown": "ירידת הקרן",
  "Cash Movements & Investor Reconciliation": "תנועות מזומן והתאמת משקיעים",
  "Item": "פריט",
  "Treatment in report": "טיפול בדוח",
  "Reported opening investor pool": "מאגר המשקיעים המדווח בפתיחה",
  "Additional external contributions": "הפקדות חיצוניות נוספות",
  "Reported withdrawal": "משיכה מדווחת",
  "Reported withdrawals": "משיכות מדווחות",
  "Reported closing NAV": "שווי נכסי נקי מדווח בסגירה",
  "Fees, carry, and taxes": "עמלות, דמי הצלחה ומסים",
  "Investor ownership / distribution schedule": "בעלות משקיעים / לוח חלוקות",
  "Performance drivers": "גורמי ביצוע",
  "Performance drivers.": "גורמי ביצוע.",
  "Risk management": "ניהול סיכונים",
  "Risk management.": "ניהול סיכונים.",
  "Investor readout": "סיכום למשקיעים",
  "Headline P&L basis": "בסיס הרווח וההפסד הראשי",
  "Internal capital movement": "תנועת הון פנימית",
  "Strategy attribution": "ייחוס לפי אסטרטגיה",
  "Withdrawal treatment": "טיפול במשיכה",
  "Duplicate handling": "טיפול ברשומות כפולות",
  "Outcome normalization": "אחידות סיווג התוצאות",
  "Intermediate-peak treatment": "טיפול בשיא ביניים",
  "Unreported items": "פריטים שלא דווחו",
  "Unclassified adjustment": "התאמה לא מסווגת",
  "Recorded bankroll reduction": "הפחתת יתרת משחק שתועדה",
  "Corrected blackjack contribution": "הפקדת בלאקג'ק מתוקנת",
  "gain": "רווח",
  "loss": "הפסד",
  "recovery": "התאוששות",
  "closing loss": "הפסד בסגירה",
  "gain; session peak": "רווח; שיא הסשן",
  "loss; full corrected contribution lost": "הפסד; מלוא ההפקדה המתוקנת אבד",
  "loss; source game not identified": "הפסד; משחק המקור לא זוהה",
  "; source game not identified": "; משחק המקור לא זוהה",
  "; source wrote 169901": "; במקור נכתב 169901",
  "$4,000.00 reduction; $2,000.00 confirmed distribution":
    "הפחתה של $4,000.00; חלוקה מאושרת של $2,000.00",
  "Not reported; none included.": "לא דווח; לא נכלל סכום.",
  "Not reported; the $100 “redeposit” is treated as internal capital recycling.":
    "לא דווח; ההפקדה החוזרת בסך $100 מטופלת כמחזור הון פנימי.",
  "$1,000 at peak; timing and custody remain unreconciled.":
    "$1,000 בשיא; העיתוי והמשמורת טרם הותאמו.",
  "$938.00 (headline source figure)": "$938.00 (נתון המקור הראשי)",
  "$0.00 (headline source figure)": "$0.00 (נתון המקור הראשי)",
  "Not provided; no amount fabricated or deducted.":
    "לא נמסר; לא הומצא ולא נוכה סכום.",
  "Not provided; allocation remains TBD.": "לא נמסר; ההקצאה טרם נקבעה.",
  "The session reached a reported peak NAV of $8,238 before closing at $0.":
    "הסשן הגיע לשווי נכסי נקי מדווח של $8,238 בשיא, לפני סגירה ב־$0.",
  "The corrected contribution register totals $9,500. Of that amount, $9,000 was deployed across the recorded session, the final additional deployment, and Henry's blackjack deployment, leaving $500 undeployed.":
    "רשם ההפקדות המתוקן מסתכם ב־$9,500. מתוך סכום זה, $9,000 הושקעו לאורך הסשן המתועד, ההשקעה הנוספת הסופית והשקעת הבלאקג'ק של הנרי, ונותרו $500 שלא הושקעו.",
  "Management observed two major recovery waves, but repeated full-bankroll exposure ultimately erased all session capital after a new peak. The principal operating lesson is to set profit-lock and stop-loss thresholds before play; this is a risk-control recommendation, not evidence of a repeatable edge.":
    "ההנהלה זיהתה שני גלי התאוששות משמעותיים, אך חשיפה חוזרת של מלוא יתרת המשחק מחקה לבסוף את כל הון הסשן לאחר שיא חדש. הלקח התפעולי המרכזי הוא לקבוע מראש ספי נעילת רווח ועצירת הפסד; זו המלצה לבקרת סיכון ולא ראיה ליתרון שניתן לשחזור.",
  "Management observed stronger execution while using a":
    "ההנהלה זיהתה ביצוע טוב יותר בעת שימוש ב־",
  "and favorable results in": "ותוצאות חיוביות ב־",
  "These observations will be tracked across future sessions before being treated as repeatable operating advantages.":
    "תצפיות אלה ייבחנו בסשנים עתידיים לפני שיוגדרו כיתרונות תפעוליים שניתנים לשחזור.",
  "We will no longer use the Irish VPN.": "לא נשתמש עוד ב־VPN אירי.",
  "This memo summarizes the recorded Fund 4 Session 1 activity across Blackjack, Mines, Dice, Aviator, Le Bandit, and Double Rainbow. All performance figures below are calculated from the source balance sequence.":
    "מזכר זה מסכם את הפעילות המתועדת בקרן 4, סשן 1, במשחקים Blackjack, Mines, Dice, Aviator, Le Bandit ו‑Double Rainbow. כל נתוני הביצועים שלהלן חושבו מרצף היתרות במקור.",
  "Source notes contain a $230 balance gap between $5,700 and $5,930. It is presented as an unclassified adjustment pending confirmation.":
    "ברשומות המקור קיים פער יתרה של $230 בין $5,700 ל־$5,930. הוא מוצג כהתאמה לא מסווגת הממתינה לאישור.",
  "The recorded balance transitions reconcile opening capital of $5,000 to closing NAV of $0. The $230 movement between the first two Mines entries is included explicitly so the bridge remains complete and auditable.":
    "שינויי היתרה המתועדים מתאימים הון פתיחה של $5,000 לשווי נכסי נקי של $0 בסגירה. התנועה בסך $230 בין שתי רשומות Mines הראשונות נכללת במפורש כדי לשמור על גשר מלא וניתן לביקורת.",
  "Blackjack, Dice, and two Mines sequences produced the primary gains. Those gains were outweighed by losses in Aviator, Le Bandit, Double Rainbow, and the final Mines sequence.":
    "Blackjack, Dice ושני רצפי Mines יצרו את עיקר הרווחים. הפסדים ב‑Aviator, ב‑Le Bandit, ב‑Double Rainbow וברצף Mines הסופי עלו על רווחים אלה.",
  "Peak NAV fell from $8,238 to $0. The closing outcome reflects a full loss of the session starting balance and highlights the concentration risk of continuing play after the reported peak.":
    "שווי הנכסים הנקי ירד משיא של $8,238 ל־$0. תוצאת הסגירה משקפת אובדן מלא של יתרת הפתיחה ומדגישה את סיכון הריכוז שבהמשך משחק לאחר השיא המדווח.",
  "Starting and ending balances are transcribed from the source notes. P&L is calculated as ending balance less starting balance for each transition. No session date, duration, external cash flow, or distribution record was provided in this memo source.":
    "יתרות הפתיחה והסיום הועתקו מרשומות המקור. הרווח וההפסד בכל מעבר מחושב כיתרת הסיום פחות יתרת הפתיחה. במקור המזכר לא נמסרו תאריך סשן, משך, תזרים חיצוני או רישום חלוקה.",
  "This memo summarizes the recorded Fund 5 Session 1 activity, corrected contribution basis, distributions, the additional $2,000 deployment lost at the end of the session, and a further $2,000 blackjack deployment contributed by Henry and lost in full.":
    "מזכר זה מסכם את הפעילות המתועדת בקרן 5, סשן 1, את בסיס ההפקדות המתוקן, את החלוקות, את ההשקעה הנוספת בסך $2,000 שאבדה בסוף הסשן, ואת השקעת הבלאקג'ק הנוספת בסך $2,000 שהופקדה על ידי הנרי ואבדה במלואה.",
  "The recorded strategy began with $5,000, reached an interpreted peak balance of $16,990.10, and distributed $4,000 when the balance later reached $10,000.":
    "האסטרטגיה המתועדת החלה ב־$5,000, הגיעה ליתרת שיא מפורשת של $16,990.10, וחילקה $4,000 כאשר היתרה הגיעה בהמשך ל־$10,000.",
  "A final $2,000 deployment was fully lost after the original notes ended, and a further $2,000 contributed by Henry was fully lost at blackjack. Including both losses produces corrected net P&L of -$5,000 and closing retained cash of $500.":
    "השקעה סופית בסך $2,000 אבדה במלואה לאחר שרשומות המקור הסתיימו, וסכום נוסף של $2,000 שהופקד על ידי הנרי אבד במלואו בבלאקג'ק. הכללת שני ההפסדים מניבה רווח והפסד נטו מתוקן של -$5,000 ויתרת מזומן סופית של $500.",
  "and the session return is": "ותשואת הסשן היא",
  "Fund 5 retained $4,500 of total value at close: $4,000 already distributed plus $500 of undeployed cash. This equals 0.47x contributed capital.":
    "קרן 5 שמרה על ערך כולל של $4,500 בסגירה: $4,000 שכבר חולקו בתוספת $500 במזומן שלא הושקע. זה שווה לפי 0.47 מההון שהופקד.",
  "Contributed capital of $9,500 less deployed capital of $9,000 leaves $500 undeployed. Adding $4,000 of distributions produces total retained value of $4,500. Compared with $9,500 contributed capital, corrected net P&L is -$5,000, or -52.63%.":
    "הון שהופקד בסך $9,500 בניכוי הון שהושקע בסך $9,000 מותיר $500 שלא הושקעו. הוספת חלוקות בסך $4,000 מניבה ערך כולל שנשמר של $4,500. בהשוואה להון שהופקד בסך $9,500, הרווח וההפסד נטו המתוקן הוא -$5,000, או -52.63%.",
  "The largest positive movement came from Sugar Rush 1000, which increased the recorded balance from $5,244.25 to an interpreted $16,990.10.":
    "התנועה החיובית הגדולה ביותר הגיעה מ‑Sugar Rush 1000, שהגדיל את היתרה המתועדת מ־$5,244.25 ליתרה מפורשת של $16,990.10.",
  "Performance drivers. The largest positive movement came from Sugar Rush 1000, which increased the recorded balance from $5,244.25 to an interpreted $16,990.10.":
    "מנועי הביצועים. התנועה החיובית הגדולה ביותר הגיעה מ‑Sugar Rush 1000, שהגדיל את היתרה המתועדת מ־$5,244.25 ליתרה מפורשת של $16,990.10.",
  "Loss concentration. The session gave back gains through Pirot, Fist of Destruction, Blackjack, and Le Bandit. The unrecorded final $2,000 deployment added a complete loss after the original closing sequence, and Henry's $2,000 blackjack deployment was likewise lost in full. Two separate $2,000 tranches were therefore committed after the recorded bankroll had already reached $0.00, and neither returned capital.":
    "ריכוז הפסדים. הסשן החזיר את הרווחים דרך Pirot, Fist of Destruction, Blackjack ו‑Le Bandit. ההשקעה הסופית שלא תועדה בסך $2,000 הוסיפה הפסד מלא לאחר רצף הסגירה המקורי, והשקעת הבלאקג'ק של הנרי בסך $2,000 אבדה אף היא במלואה. לפיכך הוקצו שתי מנות נפרדות בסך $2,000 לאחר שיתרת המשחק המתועדת כבר הגיעה ל־$0.00, ואף אחת מהן לא החזירה הון.",
  "The source entry \"169901\" is interpreted as $16,990.10 because the immediately following balance is $16,190.55.":
    "רשומת המקור \"169901\" מפורשת כ־$16,990.10 משום שהיתרה הבאה מיד אחריה היא $16,190.55.",
  "The additional $2,000 is treated as new capital deployed and fully lost at session end.":
    "הסכום הנוסף בסך $2,000 מטופל כהון חדש שהושקע ואבד במלואו בתום הסשן.",
  "Management correction (August 7, 2026). Henry's $2,000.00 is recorded as a new approved Fund 5 contribution, deployed at blackjack and lost in full. It is additive to the earlier $2,000.00 additional end deployment and does not re-describe it: contributed capital moves from $7,500.00 to $9,500.00, deployed capital from $7,000.00 to $9,000.00, net P&L from -$3,000.00 to -$5,000.00, and fund return from -40.00% to -52.63%. Undeployed cash, distributions, peak balance, and closing deployed NAV are unchanged.":
    "תיקון הנהלה (7 באוגוסט 2026). סכום של $2,000.00 מהנרי נרשם כהפקדה מאושרת חדשה לקרן 5, הושקע בבלאקג'ק ואבד במלואו. הסכום מתווסף להשקעה הנוספת הקודמת בסך $2,000.00 ואינו מתאר אותה מחדש: ההון שהופקד עולה מ־$7,500.00 ל־$9,500.00, ההון שהושקע מ־$7,000.00 ל־$9,000.00, הרווח וההפסד נטו מ־-$3,000.00 ל־-$5,000.00, ותשואת הקרן מ־-40.00% ל־-52.63%. המזומן שלא הושקע, החלוקות, יתרת השיא ושווי הנכסים הנקי המושקע בסגירה נותרו ללא שינוי.",
  "The contribution register uses the corrected $3,500 allocation. Beyond Henry's $2,000.00, the split of the remaining $7,500.00 across individual limited partners was not provided and is presented in aggregate only; it has not been inferred from the play log.":
    "רשם ההפקדות משתמש בהקצאה המתוקנת בסך $3,500. מעבר ל־$2,000.00 של הנרי, פילוח יתרת $7,500.00 בין שותפים מוגבלים בודדים לא נמסר ומוצג במצטבר בלבד; הוא לא נגזר מיומן המשחק.",
  "Avi and LouieG are the Fund 5 investing leads; this operating role is separate from limited-partner ownership and contributions. Henry's role here is that of a contributing limited partner, not an investing lead.":
    "Avi ו‑LouieG הם מובילי ההשקעות של קרן 5; תפקיד תפעולי זה נפרד מבעלות ומהפקדות של שותפים מוגבלים. תפקידו של הנרי כאן הוא של שותף מוגבל מפקיד, ולא של מוביל השקעות.",
  "Fund 4 S1 opened at $5,000 and closed at $0, producing a net loss of $5,000 and a":
    "קרן 4, סשן 1, נפתחה ב־$5,000 ונסגרה ב־$0, עם הפסד נטו של $5,000 ותשואת",
  "session return. The account reached $8,238 at its peak before the subsequent drawdown.":
    "בסשן. החשבון הגיע ל־$8,238 בשיא לפני הירידה שבאה לאחר מכן.",
  "The strongest individual gain was Mines (":
    "הרווח הבודד הגדול ביותר נרשם ב‑Mines (",
  "). The largest losses were the final Mines sequence (":
    "). ההפסדים הגדולים ביותר היו ברצף Mines הסופי (",
  ") and Le Bandit (": ") וב‑Le Bandit (",
  "Money Down Capital generated a":
    "Money Down Capital יצרה רווח בסשן בסך",
  "session gain, increasing NAV from $600.00 to $938.00 in 28m 25s. This represents a":
    ", והגדילה את השווי הנכסי הנקי מ־$600.00 ל־$938.00 בתוך 28 דקות ו־25 שניות. נתון זה מייצג תשואה של",
  "return and a 1.56x closing capital multiple, with peak NAV reaching $1,222.43.":
    "ומכפיל הון של פי 1.56 בסגירה, כאשר שווי הנכסים הנקי בשיא הגיע ל־$1,222.43.",
  "The NAV bridge fully reconciles to the reported":
    "גשר שווי הנכסים הנקי מותאם במלואו לרווח המדווח בסך",
  "gain. Baccarat recovery and Le Digger growth generated":
    ". ההתאוששות בבקרה והצמיחה ב‑Le Digger יצרו",
  "of gross capital expansion after the initial strategy basket, demonstrating rapid recovery and upside capture.":
    "של התרחבות הון ברוטו לאחר סל האסטרטגיות הראשוני, והדגימו התאוששות מהירה ומימוש פוטנציאל העלייה.",
  "Strategy attribution highlights two principal return drivers: Baccarat (":
    "ייחוס האסטרטגיות מדגיש שני גורמי תשואה מרכזיים: Baccarat (",
  ") and Le Digger (": ") ו‑Le Digger (",
  "). Sub-events overlap with fund-level stages and are shown for attribution rather than aggregation.":
    "). אירועי המשנה חופפים לשלבים ברמת הקרן ומוצגים לצורכי ייחוס ולא לצורך חיבור.",
  "The reported $1,000 peak withdrawal reflects an active profit-preservation action. Because custody timing was not documented against the later $938 closing NAV, it remains disclosed separately and is excluded from headline return calculations.":
    "המשיכה המדווחת בסך $1,000 בשיא משקפת פעולה אקטיבית לשימור רווח. מאחר שעיתוי המשמורת לא תועד מול שווי נכסי נקי של $938 בסגירה, המשיכה מוצגת בנפרד ואינה נכללת בחישובי התשואה הראשיים.",
  "Le Digger was the largest disclosed contributor, generating":
    "Le Digger היה הגורם המדווח הגדול ביותר ויצר",
  "on a $100 stake. Baccarat added":
    "על אחזקה בסך $100. Baccarat הוסיף",
  "and helped restore the capital base after early volatility.":
    "וסייע להשיב את בסיס ההון לאחר התנודתיות המוקדמת.",
  "Peak NAV reached $1,222.43 before the final Blackjack sequence reduced NAV by $284.43. Despite the pullback, the session closed $338 above opening capital, preserving a":
    "שווי הנכסים הנקי הגיע לשיא של $1,222.43 לפני שרצף הבלאקג'ק הסופי הפחית אותו ב־$284.43. למרות הירידה, הסשן נסגר $338 מעל הון הפתיחה ושמר על תשואה נטו של",
  "net return.": ".",
  "The session produced strong net appreciation, a 1.56x closing capital multiple, and multiple successful recovery events. Performance demonstrates meaningful upside potential, while position sizing and profit preservation remain central to managing the volatility of casino-based strategies.":
    "הסשן הניב עליית ערך נטו חזקה, מכפיל הון של פי 1.56 בסגירה ומספר אירועי התאוששות מוצלחים. הביצועים מדגימים פוטנציאל עלייה משמעותי, בעוד שגודל הפוזיציה ושימור הרווח נותרים מרכזיים בניהול התנודתיות של אסטרטגיות מבוססות קזינו.",
  "Fund-level P&L is calculated from the reported opening capital of $600 and reported closing NAV of $938.":
    "הרווח וההפסד ברמת הקרן מחושב מהון פתיחה מדווח של $600 ומשווי נכסי נקי מדווח של $938 בסגירה.",
  "The $100 “redeposit” is treated as an internal reallocation because the source does not identify a new external contribution.":
    "ההפקדה החוזרת בסך $100 מטופלת כהקצאה פנימית מחדש משום שהמקור אינו מציין הפקדה חיצונית חדשה.",
  "Strategy-level P&L is derived from the stated before-and-after values. Several entries are sub-events within a broader fund-level stage and must not be added together.":
    "הרווח וההפסד ברמת האסטרטגיה נגזר מערכי הלפני ואחרי שדווחו. מספר רשומות הן אירועי משנה בתוך שלב רחב יותר ברמת הקרן, ואין לחבר אותן.",
  "The stated $1,000 withdrawal is disclosed but is not added to performance because its timing is inconsistent with the later reported closing NAV.":
    "המשיכה המדווחת בסך $1,000 מוצגת אך אינה מתווספת לביצועים, משום שהעיתוי שלה אינו מתיישב עם שווי הנכסים הנקי שדווח בהמשך בסגירה.",
  "Fees, carried interest, taxes, expenses, investor ownership percentages, and distribution allocations were not provided and have not been fabricated.":
    "עמלות, דמי הצלחה, מסים, הוצאות, שיעורי בעלות של משקיעים והקצאות חלוקה לא נמסרו ולא הומצאו.",
  "Money Down Capital recorded a":
    "Money Down Capital רשמה הפסד בסשן בסך",
  "session loss, reducing NAV from $9,500.00 to $0.00. The bankroll reached a $17,800.00 peak (":
    ", שהפחית את שווי הנכסים הנקי מ־$9,500.00 ל־$0.00. יתרת המשחק הגיעה לשיא של $17,800.00 (",
  "versus opening) before a complete peak-to-close drawdown, for a 0.00x closing capital multiple.":
    "לעומת הפתיחה) לפני ירידה מלאה מהשיא לסגירה, עם מכפיל הון של פי 0.00 בסגירה.",
  "The NAV bridge reconciles exactly to the":
    "גשר שווי הנכסים הנקי מותאם במדויק להפסד הראשי בסך",
  "headline loss. Three recovery phases produced":
    ". שלושה שלבי התאוששות יצרו",
  "of gross capital expansion, but the final $17,800.00 bankroll loss erased the peak and all opening capital.":
    "של התרחבות הון ברוטו, אך אובדן יתרת המשחק הסופי בסך $17,800.00 מחק את השיא ואת מלוא הון הפתיחה.",
  "The activity ledger includes 25 unique sequential events after removing two exact repeated records. Derived P&L follows the reported before-and-after values; source outcome labels are retained only when they agree with the numeric path.":
    "ספר הפעילות כולל 25 אירועים רציפים ייחודיים לאחר הסרת שתי רשומות כפולות זהות. הרווח וההפסד המחושב מבוסס על ערכי הלפני ואחרי שדווחו; תוויות התוצאה מהמקור נשמרות רק כאשר הן תואמות למסלול המספרי.",
  "No external contributions, withdrawals, fees, or investor allocations were documented. Headline performance therefore uses the stated $9,500.00 opening balance and the final stated $0.00 balance only.":
    "לא תועדו הפקדות חיצוניות, משיכות, עמלות או הקצאות משקיעים. לפיכך, הביצועים הראשיים משתמשים רק ביתרת הפתיחה שדווחה בסך $9,500.00 וביתרה הסופית שדווחה בסך $0.00.",
  "The largest completed positive moves were Double Rainbow (":
    "התנועות החיוביות שהושלמו והיו הגדולות ביותר נרשמו ב‑Double Rainbow (",
  "), Mines (": "), ב‑Mines (",
  "), and Blackjack Private (": ") וב‑Blackjack Private (",
  "). The final Blackjack sequence briefly added":
    "). רצף הבלאקג'ק הסופי הוסיף לזמן קצר",
  "to reach the session peak, but that gain was not preserved.":
    "והביא לשיא הסשן, אך רווח זה לא נשמר.",
  "The session experienced repeated deep drawdowns and ended with a full loss from the $17,800.00 peak. Recovery capacity did not offset the absence of a documented profit-lock or stop-loss rule.":
    "הסשן חווה ירידות עמוקות חוזרות והסתיים בהפסד מלא משיא של $17,800.00. יכולת ההתאוששות לא קיזזה את היעדרו של כלל מתועד לנעילת רווח או לעצירת הפסד.",
  "The session closed at a":
    "הסשן נסגר בתשואה של",
  "return and a 0.00x capital multiple. The result demonstrates extreme loss severity and should not be presented as evidence of a durable operating advantage.":
    "ובמכפיל הון של פי 0.00. התוצאה מדגימה חומרת הפסד קיצונית ואין להציגה כראיה ליתרון תפעולי בר־קיימא.",
  "Fund-level session P&L is calculated from the reported opening capital of $9,500.00 and the final stated closing NAV of $0.00.":
    "הרווח וההפסד של הסשן ברמת הקרן מחושב מהון הפתיחה המדווח בסך $9,500.00 ומשווי הנכסים הנקי הסופי בסגירה בסך $0.00.",
  "Two exact repeated records—Dice ($8,474.49 → $5,000.77) and Double Rainbow ($5,443.00 → $10,167.00)—are counted once.":
    "שתי רשומות כפולות זהות — Dice ($8,474.49 ← $5,000.77) ו‑Double Rainbow ($5,443.00 ← $10,167.00) — נספרות פעם אחת.",
  "Win/loss classifications are derived from the numeric path when handwritten labels are missing or conflict. Lucky Pack, for example, is treated as a loss because NAV declined from $11,962.78 to $11,302.72.":
    "סיווגי זכייה והפסד נגזרים מהמסלול המספרי כאשר התוויות הידניות חסרות או סותרות. Lucky Pack, לדוגמה, מטופל כהפסד משום ששווי הנכסים הנקי ירד מ־$11,962.78 ל־$11,302.72.",
  "The final Blackjack path is interpreted as $13,067.80 → $17,800.00 → $0.00. Accordingly, $17,800.00 is the session peak and $0.00 is closing NAV; if the final zero represented a transfer or stake allocation instead of a loss, the headline figures require revision.":
    "מסלול הבלאקג'ק הסופי מפורש כ־$13,067.80 ← $17,800.00 ← $0.00. בהתאם, $17,800.00 הוא שיא הסשן ו־$0.00 הוא שווי הנכסים הנקי בסגירה; אם האפס הסופי ייצג העברה או הקצאת אחזקה במקום הפסד, יש לתקן את הנתונים הראשיים.",
  "Session duration, fees, carried interest, taxes, expenses, investor ownership percentages, and distribution allocations were not provided and have not been fabricated.":
    "משך הסשן, עמלות, דמי הצלחה, מסים, הוצאות, שיעורי בעלות של משקיעים והקצאות חלוקה לא נמסרו ולא הומצאו.",
  "Prepared from management-provided session records. Figures are rounded to the nearest cent where applicable.":
    "הוכן על בסיס רשומות סשן שסופקו על ידי ההנהלה. הנתונים מעוגלים לסנט הקרוב, לפי העניין.",
  "Money Down Capital deploys risk capital across selected slot products and table-game wagering strategies. This report summarizes realized session performance and the operating approach used to manage a highly variable return profile.":
    "Money Down Capital מקצה הון בסיכון למוצרי מכונות מזל נבחרים ולאסטרטגיות הימורים במשחקי שולחן. דוח זה מסכם את ביצועי הסשן הממומשים ואת הגישה התפעולית לניהול פרופיל תשואה בעל שונות גבוהה.",
  "Alternative gaming strategies involve a high risk of loss and materially different risk characteristics from conventional investments. This internal management summary is based on source notes supplied for Fund 4 S1 and does not represent an independent audit or assurance opinion.":
    "אסטרטגיות משחק אלטרנטיביות כרוכות בסיכון גבוה להפסד ובמאפייני סיכון השונים מהותית מהשקעות מסורתיות. סיכום הנהלה פנימי זה מבוסס על רשומות המקור של קרן 4, סשן 1, ואינו מהווה ביקורת עצמאית או חוות דעת מספקת ביטחון.",
  "Alternative gaming strategies involve a high risk of loss and materially different risk characteristics from conventional investments. This internal management summary is based on management-provided Fund 5 S1 notes, the stated contribution correction, and the August 7, 2026 Henry blackjack correction; it does not represent an independent audit or assurance opinion.":
    "אסטרטגיות משחק אלטרנטיביות כרוכות בסיכון גבוה להפסד ובמאפייני סיכון השונים מהותית מהשקעות מסורתיות. סיכום הנהלה פנימי זה מבוסס על רשומות קרן 5, סשן 1, על תיקון ההפקדה שנמסר ועל תיקון הבלאקג'ק של הנרי מ־7 באוגוסט 2026; הוא אינו מהווה ביקורת עצמאית או חוות דעת מספקת ביטחון.",
  "This management report is an unaudited summary of high-risk casino-based capital deployment. It is not audited fund reporting, a bank statement, a guarantee of future performance, or evidence of a repeatable edge. Results may vary materially; fees, taxes, and investor allocations are excluded, and deployed capital may be lost.":
    "דוח הנהלה זה הוא סיכום לא מבוקר של הקצאת הון לפעילות קזינו בסיכון גבוה. אין מדובר בדיווח קרן מבוקר, בדף חשבון בנק, בהבטחה לביצועים עתידיים או בראיה ליתרון שניתן לשחזור. התוצאות עשויות להשתנות מהותית; עמלות, מסים והקצאות למשקיעים אינם נכללים, וההון שהושקע עלול לרדת לטמיון.",
  "Activity": "פעילות",
  "Game": "משחק",
  "Loss": "הפסד",
  "Blackjack (final)": "Blackjack (סופי)",
  "Blackjack (Henry)": "Blackjack (הנרי)",
  "Additional end deployment": "השקעה נוספת בסיום",
  "loss; added correction": "הפסד; תיקון שנוסף",
  "loss; Henry contribution, added correction": "הפסד; הפקדת הנרי, תיקון שנוסף",
  "gain; source wrote 169901": "רווח; במקור נכתב 169901",
  ". These observations will be tracked across future sessions before being treated as repeatable operating advantages.":
    ". תצפיות אלה ייבחנו בסשנים עתידיים לפני שיוגדרו כיתרונות תפעוליים שניתנים לשחזור.",
  "Starting balance": "יתרת פתיחה",
  "Ending balance": "יתרת סיום",
  "Notes": "הערות",
  "Contributed capital": "הון שהופקד",
  "Deployed capital": "הון שהושקע",
  "Distributions": "חלוקות",
  "Undeployed cash": "מזומן שטרם הושקע",
  "Fund return": "תשואת הקרן",
  "Peak session balance": "יתרת שיא בסשן",
  "Closing deployed NAV": "שווי נכסי נקי מושקע בסגירה",
  "vs S&P 500": "מול S&P 500",
  "Session P&L = closing bankroll − opening bankroll. Each point is the running total of every session up to that point, so the last point is the fund's all-time P&L and ties to the aggregate fund register. Sessions run in fund order; hover a point for that session's own result, which is a separate figure from the running total.":
    "רווח והפסד בסשן = יתרת סגירה פחות יתרת פתיחה. כל נקודה מציגה את הסכום המצטבר של כל הסשנים עד אליה, ולכן הנקודה האחרונה היא הרווח וההפסד המצטבר של הקרן ומתאימה לרשם הקרנות. הסשנים מוצגים לפי סדר הקרנות; מעבר מעל נקודה מציג את תוצאת הסשן עצמו, בנפרד מהסכום המצטבר.",
  "Session documents discovered from Drive every 15 minutes":
    "מסמכי סשנים מתגלים ב‑Drive כל 15 דקות",
  ", each partner works their allocation.":
    ", כל שותף מפעיל את ההקצאה שלו.",
};

const PATTERNS: Array<{
  pattern: RegExp;
  replace: (...matches: string[]) => string;
}> = [
  {
    pattern: /^Updated (.+)$/,
    replace: (value) => `עודכן ${value}`,
  },
  {
    pattern: /^Refreshes (.+)$/,
    replace: (value) => `מתרענן ${value}`,
  },
  {
    pattern: /^Checked · (.+)$/,
    replace: (value) => `נבדק · ${value}`,
  },
  {
    pattern: /^Most recent investing session — (.+)$/,
    replace: (value) => `סשן ההשקעה האחרון — ${translateSessionLabel(value)}`,
  },
  {
    pattern: /^Featured investor report — (.+)$/,
    replace: (value) => `דוח משקיעים נבחר — ${translateSessionLabel(value)}`,
  },
  {
    pattern: /^No reports match “(.+)”\.$/,
    replace: (value) => `לא נמצאו דוחות התואמים ל״${value}״.`,
  },
  {
    pattern: /^Fund (\d+) \| Session (\d+) Performance Memo$/i,
    replace: (fund, session) => `קרן ${fund} | מזכר ביצועי סשן ${session}`,
  },
  {
    pattern: /^Fund (\d+) S(\d+)$/i,
    replace: (fund, session) => `קרן ${fund} סשן ${session}`,
  },
  {
    pattern: /^Fund (\d+) Session (\d+)$/i,
    replace: (fund, session) => `קרן ${fund} סשן ${session}`,
  },
  {
    pattern: /^Fund (\d+)$/i,
    replace: (fund) => `קרן ${fund}`,
  },
  {
    pattern: /^Session (\d+)$/i,
    replace: (session) => `סשן ${session}`,
  },
  {
    pattern: /^Session (\d+) →$/i,
    replace: (session) => `סשן ${session} ←`,
  },
  {
    pattern: /^(.+) pending, excluded$/,
    replace: (amount) => `${amount} ממתינים ואינם נכללים`,
  },
  {
    pattern: /^All partners \((\d+)\)$/,
    replace: (count) => `כל השותפים (${count})`,
  },
  {
    pattern: /^(\d+) partner$/,
    replace: (count) => `${count} שותף`,
  },
  {
    pattern: /^(\d+) partners$/,
    replace: (count) => `${count} שותפים`,
  },
  {
    pattern: /^This session (.+)$/,
    replace: (value) => `הסשן הנוכחי ${value}`,
  },
  {
    pattern: /^All time (.+)$/,
    replace: (value) => `מצטבר ${value}`,
  },
  {
    pattern: /^Closes (.+)$/,
    replace: (value) => `סגירה ב־${value}`,
  },
  {
    pattern: /^(.+) recorded this session$/,
    replace: (value) => `${value} נרשמו בסשן זה`,
  },
  {
    pattern: /^(.+) performance statement$/,
    replace: (value) => `דוח ביצועים ל־${value}`,
  },
  {
    pattern:
      /^([A-Z][a-z]+) (\d{1,2}) performance statement · Capital deployment & realized P&L$/,
    replace: (month, day) =>
      `דוח ביצועים ל־${hebrewDate(month, day)} · הקצאת הון ורווח והפסד ממומש`,
  },
  {
    pattern: /^— a ([+−-]?[0-9.,]+%) return on capital$/,
    replace: (value) => `— תשואה של ${value} על ההון`,
  },
  {
    pattern: /^\|?\s*Session duration: (.+?)\s*\|\s*Status: (.+)$/,
    replace: (duration, status) =>
      `| משך הסשן: ${duration === "Not provided" ? "לא נמסר" : duration} | סטטוס: ${
        status === "Internal management report"
          ? "דוח הנהלה פנימי"
          : status === "Unaudited"
            ? "לא מבוקר"
            : status
      }`,
  },
  {
    pattern:
      /^Reporting period: ([A-Z][a-z]+) (\d{1,2}), (\d{4}) \| Session duration: (.+) \| Status: (.+)$/,
    replace: (month, day, year, duration, status) =>
      `תקופת הדיווח: ${hebrewDate(month, day, year)} | משך הסשן: ${duration} | סטטוס: ${
        status === "Unaudited" ? "לא מבוקר" : status
      }`,
  },
  {
    pattern: /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4}) · Session result only — not the lifetime P&L$/,
    replace: (month, day, year) =>
      `${hebrewDate(month, day, year)} · תוצאת הסשן בלבד — לא הרווח וההפסד המצטבר`,
  },
  {
    pattern: /^([A-Z][a-z]+) (\d{1,2}), (\d{4})$/,
    replace: (month, day, year) => hebrewDate(month, day, year),
  },
  {
    pattern: /^([A-Z][a-z]+) (\d{1,2})$/,
    replace: (month, day) => hebrewDate(month, day),
  },
  {
    pattern: /^(\d+) (partner|partners) · (.+) committed · (.+) NAV$/,
    replace: (count, unit, committed, nav) =>
      `${count} ${unit === "partner" ? "שותף" : "שותפים"} · ${committed} הוקצו · שווי נכסי נקי ${nav}`,
  },
  {
    pattern: /^Pending and excluded from the table above: (.+)\.$/,
    replace: (value) => `ממתינים ואינם נכללים בטבלה לעיל: ${value}.`,
  },
  {
    pattern: /^(.+) of pending contributions is listed separately and excluded, matching the fund's approved capital\.$/,
    replace: (value) =>
      `${value} של תרומות ממתינות מוצגים בנפרד ואינם נכללים, בהתאם להון המאושר של הקרן.`,
  },
  {
    pattern: /^— nothing left to apportion$/,
    replace: () => "— לא נותר הון לחלוקה",
  },
  {
    pattern: /^Investor Report · (.+)$/,
    replace: (value) => `דוח משקיעים · ${value}`,
  },
  {
    pattern: /^(.+) — Investor Report$/,
    replace: (value) => `${translateSessionLabel(value)} — דוח משקיעים`,
  },
  {
    pattern: /^© 2026 Money Down Capital$/,
    replace: () => "© 2026 Money Down Capital",
  },
];

function translateSessionLabel(value: string): string {
  return value
    .replace(/\bFund\s*(\d+)/gi, "קרן $1")
    .replace(/\bSession\s*(\d+)/gi, "סשן $1")
    .replace(/\bS(\d+)\b/gi, "סשן $1");
}

const HEBREW_MONTHS: Record<string, string> = {
  jan: "בינואר",
  january: "בינואר",
  feb: "בפברואר",
  february: "בפברואר",
  mar: "במרץ",
  march: "במרץ",
  apr: "באפריל",
  april: "באפריל",
  may: "במאי",
  jun: "ביוני",
  june: "ביוני",
  jul: "ביולי",
  july: "ביולי",
  aug: "באוגוסט",
  august: "באוגוסט",
  sep: "בספטמבר",
  september: "בספטמבר",
  oct: "באוקטובר",
  october: "באוקטובר",
  nov: "בנובמבר",
  november: "בנובמבר",
  dec: "בדצמבר",
  december: "בדצמבר",
};

function hebrewDate(month: string, day: string, year?: string): string {
  const monthName = HEBREW_MONTHS[month.toLowerCase()] ?? month;
  return year ? `${day} ${monthName} ${year}` : `${day} ${monthName}`;
}

function interpolate(value: string, values?: Values): string {
  if (!values) return value;
  return value.replace(/\{(\w+)\}/g, (_, key: string) =>
    Object.prototype.hasOwnProperty.call(values, key)
      ? String(values[key])
      : `{${key}}`,
  );
}

function preserveWhitespace(source: string, translated: string): string {
  const leading = source.match(/^\s*/)?.[0] ?? "";
  const trailing = source.match(/\s*$/)?.[0] ?? "";
  return `${leading}${translated}${trailing}`;
}

export function translateText(
  source: string,
  language: Language,
  values?: Values,
): string {
  if (language === "en") return interpolate(source, values);

  const interpolated = interpolate(source, values);
  const trimmed = interpolated.trim();
  if (!trimmed) return interpolated;
  const normalized = trimmed.replace(/[’‘]/g, "'").replace(/\u00a0/g, " ");

  const exact = HEBREW[trimmed] ?? HEBREW[normalized];
  if (exact) return preserveWhitespace(interpolated, exact);

  const punctuated = normalized.match(/^(.*?)([.!?:])$/);
  if (punctuated && HEBREW[punctuated[1]]) {
    return preserveWhitespace(
      interpolated,
      `${HEBREW[punctuated[1]]}${punctuated[2]}`,
    );
  }

  for (const { pattern, replace } of PATTERNS) {
    const match = normalized.match(pattern);
    if (match) {
      return preserveWhitespace(interpolated, replace(...match.slice(1)));
    }
  }

  return interpolated;
}

export function searchableText(source: string, language: Language): string {
  const translated = translateText(source, language);
  return language === "he" ? `${source} ${translated}` : source;
}
