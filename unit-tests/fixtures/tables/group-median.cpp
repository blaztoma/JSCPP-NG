#include <algorithm>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

struct Irasas {
    string City;
    string Kind;
    int Value;
};

struct Irasas_2 {
    string City;
    string Kind;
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
        getline(eilutes_duomenys, irasas.City, ',');
        getline(eilutes_duomenys, irasas.Kind, ',');
        getline(eilutes_duomenys, laukas, '\r');
        irasas.Value = stoi(laukas);
        lentele.push_back(irasas);
    }
    vector<vector<Irasas>> grupes;
    for (const Irasas& irasas : lentele) {
        int grupe = 0;
        while (grupe < grupes.size() && !(grupes[grupe][0].City == irasas.City && grupes[grupe][0].Kind == irasas.Kind)) ++grupe;
        if (grupe == grupes.size()) grupes.push_back({});
        grupes[grupe].push_back(irasas);
    }
    vector<Irasas_2> lentele_2;
    for (const auto& grupe : grupes) {
        vector<int> reiksmes;
        for (const Irasas& irasas : grupe) {
            reiksmes.push_back(irasas.Value);
        }
        double rodiklis = 0;
        stable_sort(reiksmes.begin(), reiksmes.end());
        int vidurys = reiksmes.size() / 2;
        rodiklis = reiksmes[vidurys];
        if (reiksmes.size() % 2 == 0) rodiklis = (0.5 * reiksmes[vidurys] + 0.5 * reiksmes[vidurys - 1]);
        lentele_2.push_back({grupe[0].City, grupe[0].Kind, rodiklis});
    }
    cout << "City\tKind\tResult" << "\n";
    for (const Irasas_2& irasas : lentele_2) {
        cout << irasas.City << "\t" << irasas.Kind << "\t" << irasas.Result << "\n";
    }
    return 0;
}
