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
    vector<int> s;
    for (const Irasas& irasas : d) {
        s.push_back(irasas.Age);
    }
    vector<int> a = s;
    a[0] = 99;
    cout << "[";
    for (int i = 0; i < a.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << a[i];
    }
    cout << "]" << "\n";
    vector<int> rodiklis = s;
    cout << "[";
    for (int i = 0; i < rodiklis.size(); ++i) {
        if (i > 0) cout << ", ";
        cout << rodiklis[i];
    }
    cout << "]" << "\n";
    cout << "Name\tAge\tScore\tActive" << "\n";
    for (const Irasas& irasas : d) {
        cout << irasas.Name << "\t" << irasas.Age << "\t" << irasas.Score << "\t" << (irasas.Active ? "True" : "False") << "\n";
    }
    return 0;
}
