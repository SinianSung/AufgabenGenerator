"use strict";

// Reihenfolge der Aufgaben in der Auswahl (Generator und Lehrerseite), pro Thema.
// Zum Umsortieren einfach die Zeilen verschieben. Die Kennung in Anführungszeichen muss
// genau stimmen; der Kommentar dahinter ist nur der Titel zur Orientierung.
// Aufgaben, die hier fehlen (z. B. neue), erscheinen am Ende ihres Themas, alphabetisch.
// Die Reihenfolge der Themen selbst steht in app.js (curriculum).
const exerciseOrder = {
  "Grundlagen": [
    "1_12_betrags_gleichungen_schwer", // Betragsgleichungen
    "1_11_betrags_gleichungen", // Betragsungleichungen
    "1_13_betragsungleichungen_schwer", // Betragsungleichungen (schwer)
    "1_02_beweis_rational", // Beweis der Irrationalität
    "1_08_quotienten_addieren", // Brüche addieren
    "1_10_quotienten_vereinfachen", // Doppelbrüche vereinfachen
    "1_07_intervall_schreibweise", // Intervallschreibweise
    "1_01_mengenoperationen", // Mengenoperationen
    "1_03_quotientendarstellung", // Periodische Dezimalzahl als Bruch
    "1_09_quotienten_potenz", // Quotienten potenzieren
    "1_05_venn-diagramm", // Venn-Diagramm
    "1_04_wissenschaftliche darstellung", // Wissenschaftliche Darstellung
    "1_06_zahlmengen", // Zahlmengen
  ],
  "Terme": [
    "1_22_binomischer_lehrsatz", // Binomischer Lehrsatz
    "1_32_einfaches_partielles_radizieren", // Einfaches partielles Radizieren
    "1_14_grad_terme", // Grad eines Terms
    "1_25_summen_faktorisieren", // Klammern ausmultiplizieren
    "1_31_partiel_radizieren", // Partielles Radizieren
    "1_29_potenzen_vereinfachen_div", // Potenzen dividieren
    "1_28_potenzen_vereinfachen_mul", // Potenzen multiplizieren
    "1_30_potenzen_vereinfachen_exp", // Potenzen potenzieren
    "1_33_quadratfreie_wurzeln", // Quadratfreie Wurzeln
    "1_13_summation", // Summationen
    "1_35_teilsummen_faktorisieren_binom", // Teilsummen binomisch faktorisieren
    "1_34_teilsummen_faktorisieren", // Teilsummen faktorisieren
    "1_37_wurzelbrueche", // Wurzelbrüche
    "1_36_wurzelbrueche_einfach", // Wurzelbrüche einfach
  ],
  "Ebene Geometrie": [
    "1_56_three_quartercircles", // Drei Viertelkreise
    "1_55_gleichschenkliges_dreieck", // Fläche gleichschenkliges Dreieck
    "1_54_flaeche_gleichseitiges_dreieck", // Fläche gleichseitiges Dreieck
    "1_51_hypo mit kfacher kathete", // Hypotenuse mit mehrfacher Kathete
    "1_57_kreissehne", // Kreissehne
    "1_52_leiteraufgabe", // Leiteraufgabe
    "1_53_pythagoras_knickstelle", // Pythagoras an der Knickstelle
    "1_50_einfaches_dreieck", // Satz des Pythagoras
    "1_61_strahlensatzaufgabe_kreuz", // Strahlensatzaufgabe
    "1_59_strahlensatz", // Strahlensatz-Tabelle
    "1_58_streckungsaufgabe", // Streckungsaufgaben
  ],
  "Trigonometrie": [
    "1_62_umrechnung_bogenmass", // Bogenmass umrechnen
    "1_67_trig_exakte_werte", // Exakte trigonometrische Werte
    "1_63_rechtwinkligesDreieck", // Rechtwinkliges Dreieck
    "1_66_steigung_bestimmen", // Steigung bestimmen
    "1_64_trigonometrische_funktion_bestimmen", // Trigonometrische Funktion bestimmen
    "1_65_trig_dreieck_mit_winkel", // Trigonometrisches Dreieck mit Winkel
  ],
  "Gleichungen": [
    "bruchgleichungen_2", // Bruchgleichungen (Typ 2)
    "bruchgleichungen_3", // Bruchgleichungen (Typ 3)
    "leistungsaufgabe_generieren", // Leistungsaufgabe
    "fallunterscheidung_linear", // Lineare Gleichung mit Fallunterscheidung
    "parametergleichung_linear", // Lineare Parametergleichung
    "generate_mixing_task", // Mischungsaufgabe
    "generate_number_riddle", // Zahlenrätsel
    "zinsaufgabe_generieren", // Zinsaufgabe
  ],
  "Bruchterme": [
    "bruchterme_addieren", // Bruchterme addieren
    "bruchterme_addieren_schwer", // Bruchterme addieren (schwierig)
    "bruchterme_kuerzen", // Bruchterme kürzen
    "definitionsbereich_bruchterme", // Definitionsbereich von Bruchtermen
    "kettenbruch", // Kettenbruch vereinfachen
    "bruchungleichungen_grafisch", // Bruchungleichungen grafisch (einfach)
    "bruchungleichungen_grafisch_schwer", // Bruchungleichungen grafisch (schwer)
  ],
  "Funktionen I": [
    "functional_relations", // Funktion oder Relation erkennen
    "funktionsdarstellung", // Funktionsterm darstellen
    "forensic_humansize", // Körpergrösse aus Knochenmassen schätzen
    "generate_read_linfunction", // Lineare Funktionen ablesen
    "generate_draw_linfunction", // Lineare Funktionen zeichnen
  ],
  "Kreisfiguren": [
    "generate_kreisaufgaben", // Kreisberechnungen
  ],
  "Quadratische Gleichungen": [
    "3_02_binom_gleichungen", // Binom-Gleichungen
    "biquadratische_gleichungen", // Biquadratische Gleichungen
    "lineare_substitution_gleichungen", // Gleichungen mit linearer Substitution
    "3_05_quadratische_gleichungen", // Quadratische Gleichungen
    "3_07_parametergleichungen", // Quadratische Gleichungen mit Parametern
    "3_04_quadratisch_erganzen", // Quadratisches Ergänzen – Gleichung lösen
    "3_03_quadratisches_erganzen_wert", // Quadratisches Ergänzen – Wert
    "3_06_vieta_1", // Vieta I
    "generate_wurzelgleichungen", // Wurzelgleichungen
  ],
  "Gleichungssysteme": [
    "gleichungssystem_graphisch", // Gleichungssystem grafisch lösen
    "gleichungssystem", // Lineares Gleichungssystem lösen
    "additionsverfahren", // Lineares Gleichungssystem mit Additionsverfahren lösen
  ],
  "Quadratische Funktionen": [
    "dreipunkte_parabel", // Parabel durch drei Punkte
    "parabel_challenge", // Parabelaufgabe
    "wortparabel", // Parabel-Worträtsel
    "quad_extremal", // Produktmaximum unter einer Nebenbedingung
    "nullpunktsform_skizzieren", // Skizzieren in Nullstellenform
    "scheitelpunktsform_skizzieren", // Skizzieren in Scheitelpunktform
  ],
  "Trigonometrie II": [
    "cosinussatz", // Cosinussatz
    "trig_harmonischefunktionen", // Harmonische Funktionen
    "cos_sin_satz", // Sinus- und Cosinussatz
    "sinussatz", // Sinussatz
    "trig_gleichungen", // Trigonometrische Gleichungen
  ],
  "Potenzfunktionen": [
    "theorie_umkehrfunktionen", // Funktionstypen erkennen
    "umkehrfunktion_bestimmen", // Umkehrfunktion bestimmen
    "aufgabe_umkehrfunktion", // Umkehrfunktion einer Potenzfunktion
    "potenzfunktionen_zeichnen", // Potenzfunktionen zeichnen
  ],
  "Logarithmen und Exponentialfunktionen": [
    "stellenzahl", // Stellenzahl einer Potenz
  ],
  "Stereometrie": [
    "pyramide", // Fünfseitige Pyramide
    "geraderkegel", // Gerader Kegel
    "kegelmantel", // Kegelmantel
    "kegelstumpf", // Kegelstumpf
    "gartenweg", // Kies für einen Gartenweg
    "regentonne", // Regentonne
    "zerstauber", // Tröpfchen im Zerstäuber
    "zweikugeln", // Zwei sich berührende Kugeln
  ],
  "Wahrscheinlichkeitsrechnung": [
    "stochastisch_unabhaengig", // Baumdiagramm
    "bedingte_wahrscheinlichkeit_worte", // Bedingte Wahrscheinlichkeiten in Worten
    "bayes", // Satz von Bayes
    "aufgabe_teilbarkeit", // Teilbarkeitswahrscheinlichkeit
    "vierfeldertafel", // Vierfeldertafel
  ],
  "Exponential- und Logarithmenfunktionen": [
    "temperaturverlauf", // Erwärmen und Abkühlen (Temperaturverlauf)
    "read_exponential", // Exponentialfunktion ablesen
    "read_logarithm", // Logarithmusfunktion ablesen
  ],
  "Folgen und Reihen": [
    "folgen_glieder_grafisch", // Glieder berechnen, grafisch darstellen, Verhalten für grosse n
    "folgen_monotonie_schranken", // Monotonie und Beschränktheit
    "folgen_rekursiv_glieder", // Rekursive Folge: Glieder berechnen, explizite Darstellung
    "folgen_darstellung", // Rekursive und explizite Darstellung
    "folgen_arithmetisch_zwei_glieder", // Arithmetische Folge aus zwei Gliedern
    "folgen_geometrisch_zwei_glieder", // Geometrische Folge aus zwei Gliedern
    "reihen_summenzeichen_berechnen", // Summenzeichen: ausschreiben und berechnen
    "reihen_summenzeichen_schreiben", // Summenzeichen: Summe kurz schreiben
    "reihen_arithmetisch_anwendung", // Arithmetische Reihe (Anwendung)
    "reihen_geometrisch_anwendung", // Geometrische Reihe (Anwendung)
    "reihen_unendlich_geometrisch", // Unendliche geometrische Reihe
    "reihen_springender_ball", // Springender Ball (unendliche geometrische Reihe)
  ],
  "Grundlagen Differentialrechnungen": [
    "steigung_bestimmen", // Stellen mit gegebener Steigung
    "generate_ableitung_tangente", // Tangentengleichungen
  ],
  "Anwendungen Differentialrechnungen": [
    "generate_kurvendiskussion_exp", // Kurvendiskussion einer Exponentialfunktion
  ],
  "Integralrechnung": [
    "generate_bestimmtes_integral", // Bestimmtes Integral
    "riemannsumme", // Ober- und Untersummen
    "generate_stammfunktion", // Stammfunktion durch einen Punkt
    "generate_unbestimmtes_integral", // Unbestimmtes Integral
  ],
  "Vektoralgebra": [
    "aufgabe_betrag", // Betrag eines Vektors
    "dreiecke_zeichnen", // Dreieck skizzieren und Winkel bestimmen
    "vektoren", // Linearkombination von Vektoren
    "aufgabe_parallelogram", // Parallelogramm
    "winkelhalbierende", // Punkt auf der Winkelhalbierenden
    "aufgabe_vektor_zerlegen", // Vektor zerlegen (2D)
    "vektoren_im_quader", // Vektoren im Quader (Längen und Winkel)
    "aufgabe_vektorprodukt", // Vektorprodukt
    "skalarprodukt_winkel", // Winkel aus Skalarprodukt-Gleichungen
    "skalarprodukt_basics", // Winkel zwischen zwei Vektoren
  ],
  "Vektorgeometrie": [
    "aufgabe_abstand_gerade_punkt", // Abstand Punkt–Gerade
    "aufgabe_windschief", // Abstand windschiefer Geraden
    "aufgabe_durchstosspunkt", // Durchstosspunkt Gerade–Ebene
    "aufgabe_punktspiegeln", // Punkt an einer Ebene spiegeln
    "aufgabe_schnittpunkt", // Schnittpunkt und Schnittwinkel zweier Geraden
    "aufgabe_spurpunkte_ebenen", // Spurpunkte einer Ebene
    "aufgabe_spurpunkte_geraden", // Spurpunkte einer Geraden
  ],
  "Stochastik": [
    "binomialaufgabe", // Binomialverteilung (Urne mit Zurücklegen)
    "binomial_naeherung_warenlieferung", // Binomialverteilung als Näherung (Warenlieferung)
    "binomial_verpackung", // Binomialverteilung: einwandfreie Packungen
    "efron_wuerfel", // Efron-Würfel
    "erwartungswert_versicherung", // Erwartungswert einer Versicherung
    "gluecksspiel_erwartungswert", // Glücksspiel: Erwartungswert, Varianz, fairer Einsatz
  ],
  "Ausbau Differentialrechnung": [
    "gebrochenrational_definitionsbereich", // Definitionsbereich und Nullstellen
  ]
};
