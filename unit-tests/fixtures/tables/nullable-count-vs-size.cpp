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
    optional<string> Miestas;
    int Result;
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
    vector<vector<Irasas>> grupes;
    for (const Irasas& irasas : lentele) {
        int grupe = 0;
        while (grupe < grupes.size() && !(grupes[grupe][0].Miestas == irasas.Miestas)) ++grupe;
        if (grupe == grupes.size()) grupes.push_back({});
        grupes[grupe].push_back(irasas);
    }
    vector<Irasas_2> lentele_2;
    for (const auto& grupe : grupes) {
        vector<int> reiksmes;
        for (const Irasas& irasas : grupe) {
            if (irasas.Kiekis) reiksmes.push_back((*irasas.Kiekis));
        }
        int rodiklis = 0;
        rodiklis = reiksmes.size();
        lentele_2.push_back({grupe[0].Miestas, rodiklis});
    }
    cout << "Miestas\tResult" << "\n";
    for (const Irasas_2& irasas : lentele_2) {
        if (irasas.Miestas) cout << (*irasas.Miestas);
        else cout << "nan";
        cout << "\t";
        cout << irasas.Result;
        cout << "\n";
    }
    ifstream csv_failas_2("data.csv");
    string eilute_2;
    getline(csv_failas_2, eilute_2); // CSV header
    vector<Irasas> lentele_3;
    while (getline(csv_failas_2, eilute_2)) {
        if (eilute_2.empty()) continue;
        stringstream eilutes_duomenys_2(eilute_2);
        Irasas irasas;
        string laukas_2;
        laukas_2.clear();
        getline(eilutes_duomenys_2, laukas_2, ',');
        if (find(trukstamos_reiksmes.begin(), trukstamos_reiksmes.end(), laukas_2) == trukstamos_reiksmes.end()) {
            irasas.Miestas = laukas_2;
        }
        getline(eilutes_duomenys_2, irasas.Preke, ',');
        laukas_2.clear();
        getline(eilutes_duomenys_2, laukas_2, '\r');
        if (find(trukstamos_reiksmes.begin(), trukstamos_reiksmes.end(), laukas_2) == trukstamos_reiksmes.end()) {
            irasas.Kiekis = stoi(laukas_2);
        }
        lentele_3.push_back(irasas);
    }
    vector<vector<Irasas>> grupes_2;
    for (const Irasas& irasas : lentele_3) {
        int grupe = 0;
        while (grupe < grupes_2.size() && !(grupes_2[grupe][0].Miestas == irasas.Miestas)) ++grupe;
        if (grupe == grupes_2.size()) grupes_2.push_back({});
        grupes_2[grupe].push_back(irasas);
    }
    vector<Irasas_2> lentele_4;
    for (const auto& grupe : grupes_2) {
        int kiekis = grupe.size();
        lentele_4.push_back({grupe[0].Miestas, kiekis});
    }
    cout << "Miestas\tResult" << "\n";
    for (const Irasas_2& irasas : lentele_4) {
        if (irasas.Miestas) cout << (*irasas.Miestas);
        else cout << "nan";
        cout << "\t";
        cout << irasas.Result;
        cout << "\n";
    }
    return 0;
}
