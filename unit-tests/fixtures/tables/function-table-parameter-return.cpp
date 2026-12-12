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

vector<Irasas> adults(vector<Irasas>& data) {
    vector<Irasas> lentele;
    for (const Irasas& irasas : data) {
        if (irasas.Age >= 18) lentele.push_back(irasas);
    }
    return lentele;
}

int main() {
    ifstream csv_failas("data.csv");
    string eilute;
    getline(csv_failas, eilute); // CSV header
    vector<Irasas> d;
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
        d.push_back(irasas);
    }
    cout << "Name\tAge\tScore\tActive" << "\n";
    for (const Irasas& irasas : (adults(d))) {
        cout << irasas.Name << "\t" << irasas.Age << "\t" << irasas.Score << "\t" << (irasas.Active ? "True" : "False") << "\n";
    }
    return 0;
}
