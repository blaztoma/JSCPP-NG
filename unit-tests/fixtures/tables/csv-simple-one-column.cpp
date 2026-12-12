#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

struct Irasas {
    string Name;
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
        getline(eilutes_duomenys, irasas.Name, '\r');
        lentele.push_back(irasas);
    }
    cout << "Name" << "\n";
    for (const Irasas& irasas : lentele) {
        cout << irasas.Name << "\n";
    }
    return 0;
}
