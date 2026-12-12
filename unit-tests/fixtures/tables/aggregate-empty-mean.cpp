#include <cmath>
#include <fstream>
#include <iostream>
#include <numeric>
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
    double vidurkis = stulpelis.empty() ? nan("") : accumulate(stulpelis.begin(), stulpelis.end(), 0.0) / stulpelis.size();
    cout << vidurkis << "\n";
    return 0;
}
