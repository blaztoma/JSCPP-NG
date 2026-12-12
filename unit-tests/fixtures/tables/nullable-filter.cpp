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
    vector<Irasas> lentele_2;
    for (const Irasas& irasas : lentele) {
        if (!irasas.Kiekis || (*irasas.Kiekis) != 4) lentele_2.push_back(irasas);
    }
    cout << "Miestas\tPreke\tKiekis" << "\n";
    for (const Irasas& irasas : lentele_2) {
        if (irasas.Miestas) cout << (*irasas.Miestas);
        else cout << "nan";
        cout << "\t";
        cout << irasas.Preke;
        cout << "\t";
        if (irasas.Kiekis) cout << (*irasas.Kiekis);
        else cout << "nan";
        cout << "\n";
    }
    return 0;
}
