#include <algorithm>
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
    vector<Irasas> lentele_2 = lentele;
    stable_sort(lentele_2.begin(), lentele_2.end(), [](const Irasas& a, const Irasas& b) {
        if (a.Score != b.Score) return a.Score > b.Score;
        return a.Age < b.Age;
    });
    cout << "Name\tAge\tScore\tActive" << "\n";
    for (const Irasas& irasas : lentele_2) {
        cout << irasas.Name << "\t" << irasas.Age << "\t" << irasas.Score << "\t" << (irasas.Active ? "True" : "False") << "\n";
    }
    return 0;
}
