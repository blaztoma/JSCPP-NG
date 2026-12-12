#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>

using namespace std;

int main() {
    ostringstream teksto_srautas;
    teksto_srautas << right << setw(8) << string("labas");
    auto sulygiuotas_tekstas = teksto_srautas.str();
    string s = sulygiuotas_tekstas;
    cout << s << "\n";
    return 0;
}
