#include <algorithm>
#include <fstream>
#include <iomanip>
#include <iostream>
#include <numeric>
#include <sstream>
#include <string>
#include <vector>
#include <optional>

using namespace std;

const vector<string> trukstamos_reiksmes = {"", "#N/A", "#N/A N/A", "#NA", "-1.#IND", "-1.#QNAN", "-NaN", "-nan", "1.#IND", "1.#QNAN", "<NA>", "N/A", "NA", "NULL", "NaN", "None", "n/a", "nan", "null"};

struct Irasas {
    optional<string> Miestas;
    string Preke;
    optional<int> Kiekis;
};

struct Irasas_2 {
    string Miestas;
    string Preke;
    int Kiekis;
};

struct Irasas_3 {
    string Miestas;
    string Preke;
    int Suma;
};

struct Irasas_4 {
    optional<string> Miestas;
    int Eilutes;
};

struct Irasas_5 {
    optional<string> Miestas;
    int Uzpildyti;
};

int main() {
    int suma = 0;
    ifstream csv_failas("data.csv");
    string eilute;
    getline(csv_failas, eilute); // CSV header
    vector<Irasas> duomenys;
    while (getline(csv_failas, eilute)) {
        if (eilute.empty()) continue;
        stringstream eilutes_duomenys(eilute);
        Irasas irasas;
        string laukas;
        laukas.clear();
        getline(eilutes_duomenys, laukas, ',');
        if (find(trukstamos_reiksmes.begin(), trukstamos_reiksmes.end(), laukas) == trukstamos_reiksmes.end()) {
            irasas.Miestas = laukas;
        }
        getline(eilutes_duomenys, irasas.Preke, ',');
        laukas.clear();
        getline(eilutes_duomenys, laukas, '\r');
        if (find(trukstamos_reiksmes.begin(), trukstamos_reiksmes.end(), laukas) == trukstamos_reiksmes.end()) {
            irasas.Kiekis = stoi(laukas);
        }
        duomenys.push_back(irasas);
    }
    vector<Irasas_2> pilni;
    for (const Irasas& irasas : duomenys) {
        if (irasas.Miestas && irasas.Kiekis) pilni.push_back({(*irasas.Miestas), irasas.Preke, (*irasas.Kiekis)});
    }
    cout << pilni.size() << "\n";
    vector<vector<Irasas_2>> grupes;
    for (const Irasas_2& irasas : pilni) {
        int grupe = 0;
        while (grupe < grupes.size() && !(grupes[grupe][0].Miestas == irasas.Miestas && grupes[grupe][0].Preke == irasas.Preke)) ++grupe;
        if (grupe == grupes.size()) grupes.push_back({});
        grupes[grupe].push_back(irasas);
    }
    vector<Irasas_3> suvestine;
    for (const auto& grupe : grupes) {
        vector<int> reiksmes;
        for (const Irasas_2& irasas : grupe) {
            reiksmes.push_back(irasas.Kiekis);
        }
        int rodiklis = 0;
        rodiklis = accumulate(reiksmes.begin(), reiksmes.end(), 0);
        suvestine.push_back({grupe[0].Miestas, grupe[0].Preke, rodiklis});
    }
    vector<Irasas_3> surikiuota = suvestine;
    stable_sort(surikiuota.begin(), surikiuota.end(), [](const Irasas_3& a, const Irasas_3& b) {
        if (a.Miestas != b.Miestas) return a.Miestas < b.Miestas;
        return a.Suma > b.Suma;
    });
    vector<string> stulpelis;
    for (const Irasas_3& irasas : surikiuota) {
        stulpelis.push_back(irasas.Miestas);
    }
    cout << "[";
    for (int i = 0; i < stulpelis.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << stulpelis[i];
    }
    cout << "]" << "\n";
    vector<string> stulpelis_2;
    for (const Irasas_3& irasas : surikiuota) {
        stulpelis_2.push_back(irasas.Preke);
    }
    cout << "[";
    for (int i = 0; i < stulpelis_2.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << stulpelis_2[i];
    }
    cout << "]" << "\n";
    vector<int> sumos;
    for (const Irasas_3& irasas : surikiuota) {
        sumos.push_back(irasas.Suma);
    }
    for (int i = 0; i < sumos.size(); ++i) {
        suma = sumos[i];
        cout << fixed << setprecision(2) << (1.0 * suma) << "\n";
    }
    vector<vector<Irasas>> grupes_2;
    for (const Irasas& irasas : duomenys) {
        int grupe = 0;
        while (grupe < grupes_2.size() && !(grupes_2[grupe][0].Miestas == irasas.Miestas)) ++grupe;
        if (grupe == grupes_2.size()) grupes_2.push_back({});
        grupes_2[grupe].push_back(irasas);
    }
    vector<Irasas_4> eilutes;
    for (const auto& grupe : grupes_2) {
        int kiekis = grupe.size();
        eilutes.push_back({grupe[0].Miestas, kiekis});
    }
    vector<int> stulpelis_3;
    for (const Irasas_4& irasas : eilutes) {
        stulpelis_3.push_back(irasas.Eilutes);
    }
    cout << "[";
    for (int i = 0; i < stulpelis_3.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << stulpelis_3[i];
    }
    cout << "]" << "\n";
    vector<vector<Irasas>> grupes_3;
    for (const Irasas& irasas : duomenys) {
        int grupe = 0;
        while (grupe < grupes_3.size() && !(grupes_3[grupe][0].Miestas == irasas.Miestas)) ++grupe;
        if (grupe == grupes_3.size()) grupes_3.push_back({});
        grupes_3[grupe].push_back(irasas);
    }
    vector<Irasas_5> uzpildyti;
    for (const auto& grupe : grupes_3) {
        vector<int> reiksmes_2;
        for (const Irasas& irasas : grupe) {
            if (irasas.Kiekis) reiksmes_2.push_back((*irasas.Kiekis));
        }
        int rodiklis_2 = 0;
        rodiklis_2 = reiksmes_2.size();
        uzpildyti.push_back({grupe[0].Miestas, rodiklis_2});
    }
    vector<int> stulpelis_4;
    for (const Irasas_5& irasas : uzpildyti) {
        stulpelis_4.push_back(irasas.Uzpildyti);
    }
    cout << "[";
    for (int i = 0; i < stulpelis_4.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << stulpelis_4[i];
    }
    cout << "]" << "\n";
    return 0;
}
