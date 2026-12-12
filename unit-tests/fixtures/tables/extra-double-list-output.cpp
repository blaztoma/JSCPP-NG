#include <charconv>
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
    vector<double> stulpelis;
    for (const Irasas& irasas : lentele) {
        stulpelis.push_back(irasas.Score);
    }
    cout << "[";
    for (int i = 0; i < stulpelis.size(); ++i) {
        if (i > 0) cout << ", ";
        char simboliu_buferis[128];
        const auto konvertavimo_rezultatas = to_chars(simboliu_buferis, simboliu_buferis + sizeof(simboliu_buferis), stulpelis[i]);
        string skaiciaus_tekstas(simboliu_buferis, konvertavimo_rezultatas.ptr);
        if (isfinite(stulpelis[i]) && skaiciaus_tekstas.find_first_of(".eE") == string::npos) skaiciaus_tekstas += ".0";
        cout << skaiciaus_tekstas;
    }
    cout << "]" << "\n";
    return 0;
}
