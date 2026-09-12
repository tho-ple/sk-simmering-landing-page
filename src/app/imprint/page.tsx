import Impressum from "@/app/_components/imprint";
import Container from "@/app/_components/container";
import Header from "@/app/_components/header";
import { getClubSettings } from "@/lib/api";

export default async function Imprint() {
    const s = await getClubSettings();

    const ortAbweichend = s.impressum_ort_abweichend === "true";
    const kontaktAbweichend = s.impressum_kontakt_abweichend === "true";

    const firma = s.impressum_name;
    const adresse = ortAbweichend ? s.impressum_adresse : s.vereinsabend_ort;
    const plzOrt = ortAbweichend ? s.impressum_plz_ort : "";
    const land = ortAbweichend ? s.impressum_land : "";
    const email = s.impressum_email;

    const kontaktName = kontaktAbweichend ? s.impressum_kontakt_name : s.kontakt_name;
    const kontaktEmail = kontaktAbweichend ? s.impressum_kontakt_email : s.kontakt_email;
    const kontaktMobil = kontaktAbweichend ? s.impressum_kontakt_mobil : s.kontakt_mobil;

    return (
        <main>
          <Container>
            <Header />
            <Impressum
            firma={firma}
            adresse={adresse}
            plzOrt={plzOrt}
            land={land}
            email={email}
            kontaktName={kontaktName}
            kontaktEmail={kontaktEmail}
            kontaktMobil={kontaktMobil}
            erlaubnisText={true}
            haftungsausschlussLinks={true}
            ihreRechteText={true}/>
          </Container>
        </main>
      );
}