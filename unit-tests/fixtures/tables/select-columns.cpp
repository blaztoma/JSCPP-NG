#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

struct Irasas {
    string Name;
    int Age;
    double Score;
    bool Active;
};

struct Irasas_2 {
    string Name;
    int Age;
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
        getline(eilutes_duomenys, irasas.Name, ',');
        getline(eilutes_duomenys, laukas, ',');
        irasas.Age = stoi(laukas);
        getline(eilutes_duomenys, laukas, ',');
        irasas.Score = stod(laukas);
        getline(eilutes_duomenys, laukas, '\r');
        irasas.Active = (laukas == "True" || laukas == "true" || laukas == "TRUE");
        lentele.push_back(irasas);
    }
    vector<Irasas_2> lentele_2;
    for (const Irasas& irasas : lentele) {
        lentele_2.push_back({irasas.Name, irasas.Age});
    }
    cout << "Name\tAge" << "\n";
    for (const Irasas_2& irasas : lentele_2) {
        cout << irasas.Name << "\t" << irasas.Age << "\n";
    }
    return 0;
}
