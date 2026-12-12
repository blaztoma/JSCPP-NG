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
        getline(eilutes_duomenys, irasas.City, ',');
        getline(eilutes_duomenys, irasas.Kind, ',');
        getline(eilutes_duomenys, laukas, '\r');
        irasas.Value = stoi(laukas);
        lentele.push_back(irasas);
    }
    vector<vector<Irasas>> grupes;
    for (const Irasas& irasas : lentele) {
        int grupe = 0;
        while (grupe < grupes.size() && !(grupes[grupe][0].City == irasas.City)) ++grupe;
        if (grupe == grupes.size()) grupes.push_back({});
        grupes[grupe].push_back(irasas);
    }
    vector<Irasas_2> lentele_2;
    for (const auto& grupe : grupes) {
        int kiekis = grupe.size();
        lentele_2.push_back({grupe[0].City, kiekis});
    }
    cout << "City\tResult" << "\n";
    for (const Irasas_2& irasas : lentele_2) {
        cout << irasas.City << "\t" << irasas.Result << "\n";
    }
    return 0;
}
