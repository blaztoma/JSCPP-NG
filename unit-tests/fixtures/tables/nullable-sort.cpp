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
    vector<Irasas> lentele_2 = lentele;
    stable_sort(lentele_2.begin(), lentele_2.end(), [](const Irasas& a, const Irasas& b) {
        if (a.Miestas.has_value() != b.Miestas.has_value()) return a.Miestas.has_value();
        if (a.Miestas && b.Miestas && (*a.Miestas) != (*b.Miestas)) return (*a.Miestas) > (*b.Miestas);
        if (a.Kiekis.has_value() != b.Kiekis.has_value()) return a.Kiekis.has_value();
        return a.Kiekis && b.Kiekis && (*a.Kiekis) < (*b.Kiekis);
    });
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
