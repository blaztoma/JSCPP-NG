#include <algorithm>
#include <fstream>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

struct Irasas {
    double Value;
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
        getline(eilutes_duomenys, laukas, '\r');
        laukas.erase(remove(laukas.begin(), laukas.end(), ','), laukas.end());
        irasas.Value = stod(laukas);
        lentele.push_back(irasas);
    }
    cout << "Value" << "\n";
    for (const Irasas& irasas : lentele) {
        cout << irasas.Value << "\n";
    }
    return 0;
}
