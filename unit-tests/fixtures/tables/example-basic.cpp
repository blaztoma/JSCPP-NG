#include <algorithm>
#include <cmath>
#include <fstream>
#include <iomanip>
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

struct Irasas_2 {
    string Name;
    double Score;
};

int main() {
    ifstream csv_failas("data.csv");
    string eilute;
    getline(csv_failas, eilute); // CSV header
    vector<Irasas> duomenys;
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
        duomenys.push_back(irasas);
    }
    cout << duomenys.size() << "\n";
    vector<Irasas> atrinkta;
    for (const Irasas& irasas : duomenys) {
        if (irasas.Age >= 18) atrinkta.push_back(irasas);
    }
    vector<Irasas> surikiuota = atrinkta;
    stable_sort(surikiuota.begin(), surikiuota.end(), [](const Irasas& a, const Irasas& b) {
        return a.Score > b.Score;
    });
    vector<Irasas> pirmi;
    for (int i = 0; i < 2 && i < surikiuota.size(); ++i) {
        pirmi.push_back(surikiuota[i]);
    }
    vector<Irasas_2> stulpeliai;
    for (const Irasas& irasas : pirmi) {
        stulpeliai.push_back({irasas.Name, irasas.Score});
    }
    vector<string> vardai;
    for (const Irasas_2& irasas : stulpeliai) {
        vardai.push_back(irasas.Name);
    }
    cout << "[";
    for (int i = 0; i < vardai.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << vardai[i];
    }
    cout << "]" << "\n";
    vector<double> balai;
    for (const Irasas& irasas : duomenys) {
        balai.push_back(irasas.Score);
    }
    cout << fixed << setprecision(2) << (balai.empty() ? nan("") : accumulate(balai.begin(), balai.end(), 0.0)) << "\n";
    cout << fixed << setprecision(2) << (balai.empty() ? nan("") : accumulate(balai.begin(), balai.end(), 0.0) / balai.size()) << "\n";
    cout << fixed << setprecision(2) << (balai.empty() ? nan("") : *min_element(balai.begin(), balai.end())) << "\n";
    cout << fixed << setprecision(2) << (balai.empty() ? nan("") : *max_element(balai.begin(), balai.end())) << "\n";
    vector<double> surikiuotos_reiksmes = balai;
    stable_sort(surikiuotos_reiksmes.begin(), surikiuotos_reiksmes.end());
    double mediana = nan("");
    if (!surikiuotos_reiksmes.empty()) {
        int vidurys = surikiuotos_reiksmes.size() / 2;
        mediana = surikiuotos_reiksmes[vidurys];
        if (surikiuotos_reiksmes.size() % 2 == 0) mediana = (mediana + surikiuotos_reiksmes[vidurys - 1]) / 2.0;
    }
    cout << fixed << setprecision(2) << mediana << "\n";
    cout << balai.size() << "\n";
    return 0;
}
