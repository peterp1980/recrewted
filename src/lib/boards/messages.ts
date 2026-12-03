// Status messages of the board admin pages.
export const BOARD_MSG: Record<string, [string, boolean]> = {
  created: ["Jobbörse angelegt.", true],
  saved: ["Gespeichert.", true],
  slug: ["Kurzname: nur Kleinbuchstaben, Ziffern und Bindestriche.", false],
  name: ["Bitte einen Namen mit 2 bis 80 Zeichen.", false],
  domain: ["Die Domain ist ungültig (nur den Namen, z. B. hotel.luxjobs.de; keine recrewted- oder vercel-Adresse).", false],
  color: ["Farbe als Hex-Wert, z. B. #A81010.", false],
  logo: ["Logo: https-Adresse oder Pfad, der mit / beginnt.", false],
  imprint: ["Impressum: 30 bis 5.000 Zeichen und/oder ein https-Link.", false],
  empty: ["Bitte mindestens ein Berufsfeld oder einen Kunden wählen.", false],
  taken: ["Kurzname oder Domain sind schon vergeben.", false],
  forbidden: ["Jobbörsen verwalten nur Admins.", false],
  error: ["Das hat nicht geklappt.", false],
};
