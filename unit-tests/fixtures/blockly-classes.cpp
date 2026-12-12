#include <iomanip>
#include <iostream>
#include <numeric>
#include <string>
#include <vector>

using namespace std;

class Mokinys {
public:
    string vardas;
    vector<int> zingsniai;
    int zingsnio_ilgis;

    Mokinys(string vardas_2, vector<int> zingsniai_2, int zingsnio_ilgis_2 = 70) {
        this->vardas = vardas_2;
        this->zingsniai = zingsniai_2;
        this->zingsnio_ilgis = zingsnio_ilgis_2;
    }

    double atstumas_km() {
        return accumulate(this->zingsniai.begin(), this->zingsniai.end(), 0) * this->zingsnio_ilgis / 100000.0;
    }

    void prideti_zingsnius(int kiek) {
        this->zingsniai.push_back(kiek);
    }

};

int main() {
    vector<Mokinys> mokiniai = {
        Mokinys("Ona", {4000, 5000, 6000}),
        Mokinys("Jonas", {3000, 4000, 5000}, 75)
    };
    for (Mokinys& mokinys : mokiniai) {
        mokinys.prideti_zingsnius(1000);
        cout << mokinys.vardas << " " << fixed << setprecision(2) << mokinys.atstumas_km() << "\n";
    }
    return 0;
}
