#include <iostream>
#include <fstream>
#include <string>

using namespace std;

const int MAX_ZAIDEJU = 1000;

struct Zaidejas {
    char konferencija;
    string vardas;
    string pavarde;
    double taskai;
    double atkovoti;
    double perimti;
    double perdavimai;
    double blokuoti;
    int pozicija;
    double vidurkis;
};

double Vidurkis(const Zaidejas &z) {
    return (z.taskai + z.atkovoti + z.perimti + z.perdavimai + z.blokuoti) / 5.0;
}

void Skaityti(Zaidejas zaidejai[], int &n) {
    ifstream fin("zaidejai_data.txt");
    n = 0;
    while (n < MAX_ZAIDEJU &&
           fin >> zaidejai[n].konferencija
               >> zaidejai[n].vardas
               >> zaidejai[n].pavarde
               >> zaidejai[n].taskai
               >> zaidejai[n].atkovoti
               >> zaidejai[n].perimti
               >> zaidejai[n].perdavimai
               >> zaidejai[n].blokuoti
               >> zaidejai[n].pozicija) {
        zaidejai[n].vidurkis = Vidurkis(zaidejai[n]);
        n++;
    }
    fin.close();
}

bool AtrinktiKomanda(const Zaidejas visi[], int n, char konf, Zaidejas komanda[], int &kiek) {
    kiek = 0;
    for (int poz = 1; poz <= 5; poz++) {
        Zaidejas kandidatai[MAX_ZAIDEJU];
        int kandKiek = 0;
        for (int i = 0; i < n; i++) {
            if (visi[i].konferencija == konf &&
                visi[i].pozicija == poz &&
                visi[i].vidurkis >= 6.5) {
                kandidatai[kandKiek++] = visi[i];
            }
        }
        if (kandKiek == 0) {
            return false;
        }
        for (int i = 0; i < kandKiek - 1; i++) {
            for (int j = i + 1; j < kandKiek; j++) {
                if (kandidatai[i].vidurkis < kandidatai[j].vidurkis) {
                    Zaidejas temp = kandidatai[i];
                    kandidatai[i] = kandidatai[j];
                    kandidatai[j] = temp;
                }
            }
        }
        int imti = (kandKiek > 2) ? 2 : kandKiek;
        for (int i = 0; i < imti; i++) {
            komanda[kiek++] = kandidatai[i];
        }
    }
    return true;
}

void Rikiuoti(Zaidejas komanda[], int kiek) {
    for (int i = 0; i < kiek - 1; i++) {
        for (int j = i + 1; j < kiek; j++) {
            if (komanda[i].vidurkis > komanda[j].vidurkis) {
                Zaidejas temp = komanda[i];
                komanda[i] = komanda[j];
                komanda[j] = temp;
            }
        }
    }
}

void Spausdinti(const Zaidejas vakarai[], int kiekV, const Zaidejas rytai[], int kiekR, bool arIvyks) {
    ofstream fout("zaidejai_res.txt");
    if (!arIvyks) {
        fout << "Rungtynės neįvyks" << endl;
    } else {
        for (int i = 0; i < kiekV; i++) {
            fout << vakarai[i].vardas << " " << vakarai[i].pavarde << endl;
        }
        fout << endl;
        for (int i = 0; i < kiekR; i++) {
            fout << rytai[i].vardas << " " << rytai[i].pavarde << endl;
        }
    }
    fout.close();
}

int main() {
    Zaidejas zaidejai[MAX_ZAIDEJU];
    int n = 0;
    Skaityti(zaidejai, n);
    Zaidejas vakarai[10], rytai[10];
    int kiekV = 0, kiekR = 0;
    bool arVakarai = AtrinktiKomanda(zaidejai, n, 'V', vakarai, kiekV);
    bool arRytai = AtrinktiKomanda(zaidejai, n, 'R', rytai, kiekR);
    bool arIvyks = arVakarai && arRytai;
    if (arIvyks) {
        Rikiuoti(vakarai, kiekV);
        Rikiuoti(rytai, kiekR);
    }
    Spausdinti(vakarai, kiekV, rytai, kiekR, arIvyks);
    return 0;
}
