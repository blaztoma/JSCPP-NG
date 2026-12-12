#include <iomanip>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

using namespace std;

struct Mokinys {
    string vardas;
    vector<int> zingsniai;
    int zingsnio_ilgis;
};

double atstumas_km(Mokinys& m) {
    return accumulate(m.zingsniai.begin(), m.zingsniai.end(), 0) * m.zingsnio_ilgis / 100000.0;
}

int main() {
    vector<Mokinys> mokiniai = {
        {"Ona", {4000, 5000, 6000}, 70},
        {"Jonas", {3000, 4000, 5000}, 75}
    };
    mokiniai[1].vardas = "Jonas P.";
    for (Mokinys& mokinys : mokiniai) {
        cout << mokinys.vardas << " " << fixed << setprecision(2) << atstumas_km(mokinys) << "\n";
    }
    return 0;
}
