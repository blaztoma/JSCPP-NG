#include <algorithm>
#include <charconv>
#include <cmath>
#include <fstream>
#include <iostream>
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

int main() {
    ifstream csv_failas("data.csv");
    string eilute;
    getline(csv_failas, eilute); // CSV header
    vector<Irasas> lentele;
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
        lentele.push_back(irasas);
    }
    vector<optional<int>> stulpelis;
    for (const Irasas& irasas : lentele) {
        stulpelis.push_back(irasas.Kiekis);
    }
    vector<double> rodiklis;
    for (const auto& reiksme : stulpelis) {
        rodiklis.push_back(reiksme ? (double) *reiksme : nan(""));
    }
    cout << "[";
    for (int i = 0; i < rodiklis.size(); ++i) {
        if (i > 0) cout << ", ";
        char simboliu_buferis[128];
        const auto konvertavimo_rezultatas = to_chars(simboliu_buferis, simboliu_buferis + sizeof(simboliu_buferis), rodiklis[i]);
        string skaiciaus_tekstas(simboliu_buferis, konvertavimo_rezultatas.ptr);
        if (isfinite(rodiklis[i]) && skaiciaus_tekstas.find_first_of(".eE") == string::npos) skaiciaus_tekstas += ".0";
        cout << skaiciaus_tekstas;
    }
    cout << "]" << "\n";
    return 0;
}
