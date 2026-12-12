#include <iostream>
#include <numeric>
#include <string>
#include <vector>
#include <map>

using namespace std;

struct Mokinys {
    string vardas;
    vector<int> zingsniai;
};

int main() {
    int klase = 0;
    map<int, vector<Mokinys>> klases = {{7, {
        {"Ona", {4000, 5000}},
        {"Jonas", {3000, 6000}}
    }}, {5, {{"Egle", {2000, 3000}}}}};
    vector<int> klases_raktai = {7, 5};
    vector<Mokinys>& septintokai = klases.at(7);
    for (Mokinys& mokinys : septintokai) {
        mokinys.zingsniai.push_back(1000);
    }
    for (int i = 0; i < klases_raktai.size(); ++i) {
        klase = klases_raktai[i];
        vector<Mokinys>& mokiniai = klases.at(klases_raktai[i]);
        for (Mokinys& mokinys2 : mokiniai) {
            cout << klase << " " << mokinys2.vardas << " " << accumulate(mokinys2.zingsniai.begin(), mokinys2.zingsniai.end(), 0) << "\n";
        }
    }
    return 0;
}
