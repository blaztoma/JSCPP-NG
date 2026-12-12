#include <algorithm>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

struct Irasas {
    int Key;
    string Text;
    bool Flag;
};

struct Irasas_2 {
    int Key;
    double Result;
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
        getline(eilutes_duomenys, laukas, ',');
        irasas.Key = stoi(laukas);
        getline(eilutes_duomenys, irasas.Text, ',');
        getline(eilutes_duomenys, laukas, '\r');
        irasas.Flag = (laukas == "True" || laukas == "true" || laukas == "TRUE");
        lentele.push_back(irasas);
    }
    vector<vector<Irasas>> grupes;
    for (const Irasas& irasas : lentele) {
        int grupe = 0;
        while (grupe < grupes.size() && !(grupes[grupe][0].Key == irasas.Key)) ++grupe;
        if (grupe == grupes.size()) grupes.push_back({});
        grupes[grupe].push_back(irasas);
    }
    vector<Irasas_2> lentele_2;
    for (const auto& grupe : grupes) {
        vector<bool> reiksmes;
        for (const Irasas& irasas : grupe) {
            reiksmes.push_back(irasas.Flag);
        }
        double rodiklis = 0;
        stable_sort(reiksmes.begin(), reiksmes.end());
        int vidurys = reiksmes.size() / 2;
        rodiklis = reiksmes[vidurys];
        if (reiksmes.size() % 2 == 0) rodiklis = (0.5 * reiksmes[vidurys] + 0.5 * reiksmes[vidurys - 1]);
        lentele_2.push_back({grupe[0].Key, rodiklis});
    }
    cout << "Key\tResult" << "\n";
    for (const Irasas_2& irasas : lentele_2) {
        cout << irasas.Key << "\t" << irasas.Result << "\n";
    }
    return 0;
}
