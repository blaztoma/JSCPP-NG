#include <algorithm>
#include <cmath>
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
    vector<Irasas> lentele_2;
    for (const Irasas& irasas : lentele) {
        if (irasas.Age > 99) lentele_2.push_back(irasas);
    }
    vector<double> stulpelis;
    for (const Irasas& irasas : lentele_2) {
        stulpelis.push_back(irasas.Score);
    }
    vector<double> surikiuotos_reiksmes = stulpelis;
    stable_sort(surikiuotos_reiksmes.begin(), surikiuotos_reiksmes.end());
    double mediana = nan("");
    if (!surikiuotos_reiksmes.empty()) {
        int vidurys = surikiuotos_reiksmes.size() / 2;
        mediana = surikiuotos_reiksmes[vidurys];
        if (surikiuotos_reiksmes.size() % 2 == 0) mediana = (mediana + surikiuotos_reiksmes[vidurys - 1]) / 2.0;
    }
    cout << mediana << "\n";
    return 0;
}
