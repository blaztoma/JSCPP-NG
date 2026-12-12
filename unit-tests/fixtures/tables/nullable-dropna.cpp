#include <algorithm>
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

struct Irasas_2 {
    string Miestas;
    string Preke;
    int Kiekis;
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
    vector<Irasas_2> lentele_2;
    for (const Irasas& irasas : lentele) {
        if (irasas.Miestas && irasas.Kiekis) lentele_2.push_back({(*irasas.Miestas), irasas.Preke, (*irasas.Kiekis)});
    }
    cout << "Miestas\tPreke\tKiekis" << "\n";
    for (const Irasas_2& irasas : lentele_2) {
        cout << irasas.Miestas << "\t" << irasas.Preke << "\t" << irasas.Kiekis << "\n";
    }
    return 0;
}
